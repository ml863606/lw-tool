import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  BaseEdge,
  Controls,
  Edge,
  EdgeProps,
  Handle,
  Node,
  NodeChange,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  applyNodeChanges,
  getStraightPath,
  useReactFlow,
  useUpdateNodeInternals
} from "reactflow";
import { parseMySqlDdlToErGraph } from "../core/er/ddlParser";
import { ErGraph } from "../types/er";

type EaNodeData = {
  label: string;
  kind: "entity" | "attribute";
  isKey?: boolean;
  underlinePrimaryKey?: boolean;
  borderWidth?: number;
  fontFamily?: string;
  fontSize?: number;
  paddingX?: number;
  paddingY?: number;
  onChangeLabel?: (newLabel: string) => void;
};

const getTextSize = (text: string, fontSize: number): { width: number; height: number } => {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    if (charCode >= 0 && charCode <= 127) {
      width += fontSize * 0.55;
    } else {
      width += fontSize;
    }
  }
  return {
    width: Math.ceil(width),
    height: Math.ceil(fontSize * 1.2)
  };
};

const normalizeEntityLabel = (rawLabel: string): string => {
  const trimmed = rawLabel.trim();
  const normalized = trimmed.replace(/表$/u, "").trim();
  return normalized || trimmed;
};

const snap = (value: number): number => Math.round(value / 10) * 10;

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type LocalAttributeLayout = {
  fieldName: string;
  label: string;
  width: number;
  height: number;
  rect: Rect;
  direction: Direction;
  slotIndex: number;
  sideCount: number;
  isKey: boolean;
};

type EntityClusterLayout = {
  entity: Node<EaNodeData>;
  attributes: LocalAttributeLayout[];
  width: number;
  height: number;
};

type EntityLayoutOverride = {
  edgeLength?: number;
  directionsCount?: number;
};

type EaGenerateOptions = {
  beautifyLargeAttributeEntities: boolean;
  entityBorderWidth?: number;
  attributeBorderWidth?: number;
  entityFontFamily?: string;
  attributeFontFamily?: string;
  entityFontSize?: number;
  attributeFontSize?: number;
  entityPaddingX?: number;
  entityPaddingY?: number;
  attributePaddingX?: number;
  attributePaddingY?: number;
  edgeWidth?: number;
  underlinePrimaryKey?: boolean;
  layoutOverrides?: Record<string, EntityLayoutOverride>;
  attributeGap?: number;
};

const ATTRIBUTE_HORIZONTAL_GAP = 28;
const ATTRIBUTE_VERTICAL_GAP = 18;
const CLUSTER_PADDING = 40;
const SIDE_HANDLE_COUNT = 24;
const LARGE_ATTR_TRACK_GAP_X = 72;
const LARGE_ATTR_TRACK_GAP_Y = 58;
const LARGE_ATTRS_PER_TRACK = 10;

const DEFAULT_GENERATE_OPTIONS: EaGenerateOptions = {
  beautifyLargeAttributeEntities: false
};

type Direction = "top" | "right" | "bottom" | "left";

const defaultSql = `SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ====================== 4-1 统一登录账号 ======================
DROP TABLE IF EXISTS t_user_account;
CREATE TABLE t_user_account (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    username VARCHAR(50) NOT NULL COMMENT '登录用户名',
    password VARCHAR(100) NOT NULL COMMENT '登录密码',
    mobile VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    real_name VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '账号状态',
    last_login_time DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_mobile (mobile),
    UNIQUE KEY uk_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '统一登录账号';

-- ====================== 4-2 用户资料 ======================
DROP TABLE IF EXISTS t_user_profile;
CREATE TABLE t_user_profile (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '账号ID',
    nickname VARCHAR(50) DEFAULT NULL COMMENT '昵称',
    avatar_url VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    gender TINYINT NOT NULL DEFAULT 0 COMMENT '性别',
    birthday DATE DEFAULT NULL COMMENT '生日',
    intro VARCHAR(500) DEFAULT NULL COMMENT '个人简介',
    city_code VARCHAR(20) DEFAULT NULL COMMENT '所在城市编码',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_id (user_id),
    KEY fk_city_code (city_code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户资料';

-- ====================== 4-3 角色 ======================
DROP TABLE IF EXISTS t_role;
CREATE TABLE t_role (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    role_code VARCHAR(50) NOT NULL COMMENT '角色编码',
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_code (role_code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色';

-- ====================== 4-4 权限 ======================
DROP TABLE IF EXISTS t_permission;
CREATE TABLE t_permission (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    perm_code VARCHAR(100) NOT NULL COMMENT '权限编码',
    perm_name VARCHAR(100) NOT NULL COMMENT '权限名称',
    perm_type TINYINT NOT NULL DEFAULT 1 COMMENT '权限类型',
    parent_id BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '父级权限ID',
    path VARCHAR(255) DEFAULT NULL COMMENT '资源路径',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_perm_code (perm_code),
    KEY fk_parent_id (parent_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '权限';

-- ====================== 4-5 用户角色关联 ======================
DROP TABLE IF EXISTS t_user_role;
CREATE TABLE t_user_role (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
    role_id BIGINT UNSIGNED NOT NULL COMMENT '角色ID',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_role (user_id, role_id),
    KEY fk_user_id (user_id),
    KEY fk_role_id (role_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户角色关联';

-- ====================== 4-6 角色权限关联 ======================
DROP TABLE IF EXISTS t_role_permission;
CREATE TABLE t_role_permission (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    role_id BIGINT UNSIGNED NOT NULL COMMENT '角色ID',
    permission_id BIGINT UNSIGNED NOT NULL COMMENT '权限ID',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_role_perm (role_id, permission_id),
    KEY fk_role_id (role_id),
    KEY fk_permission_id (permission_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色权限关联';

-- ====================== 4-7 城市字典 ======================
DROP TABLE IF EXISTS t_city;
CREATE TABLE t_city (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    city_code VARCHAR(20) NOT NULL COMMENT '城市编码',
    city_name VARCHAR(50) NOT NULL COMMENT '城市名称',
    province_name VARCHAR(50) DEFAULT NULL COMMENT '省份名称',
    hot_flag TINYINT NOT NULL DEFAULT 0 COMMENT '是否热门城市',
    sort_no INT NOT NULL DEFAULT 0 COMMENT '排序值',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_city_code (city_code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '城市字典';

-- ====================== 4-8 平台轮播图管理 ======================
DROP TABLE IF EXISTS t_banner;
CREATE TABLE t_banner (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    title VARCHAR(100) NOT NULL COMMENT '轮播标题',
    image_url VARCHAR(255) NOT NULL COMMENT '图片URL',
    link_url VARCHAR(255) DEFAULT NULL COMMENT '跳转链接',
    target_type TINYINT NOT NULL DEFAULT 0 COMMENT '跳转类型',
    target_id BIGINT UNSIGNED DEFAULT NULL COMMENT '关联目标ID',
    sort_no INT NOT NULL DEFAULT 0 COMMENT '排序值',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    start_time DATETIME DEFAULT NULL COMMENT '生效开始时间',
    end_time DATETIME DEFAULT NULL COMMENT '生效结束时间',
    created_by BIGINT UNSIGNED DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY fk_created_by (created_by),
    KEY idx_target_id (target_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '平台轮播图管理';

-- ====================== 4-9 平台公告 ======================
DROP TABLE IF EXISTS t_notice;
CREATE TABLE t_notice (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    title VARCHAR(100) NOT NULL COMMENT '公告标题',
    content TEXT NOT NULL COMMENT '公告内容',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    publish_time DATETIME DEFAULT NULL COMMENT '发布时间',
    created_by BIGINT UNSIGNED DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY fk_created_by (created_by)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '平台公告';

-- ====================== 4-10 商家营销资讯 ======================
DROP TABLE IF EXISTS t_merchant_news;
CREATE TABLE t_merchant_news (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    merchant_id BIGINT UNSIGNED NOT NULL COMMENT '商家ID',
    title VARCHAR(150) NOT NULL COMMENT '资讯标题',
    cover_url VARCHAR(255) DEFAULT NULL COMMENT '封面图URL',
    content LONGTEXT NOT NULL COMMENT '资讯内容',
    status TINYINT NOT NULL DEFAULT 0 COMMENT '状态',
    published_at DATETIME DEFAULT NULL COMMENT '发布时间',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY fk_merchant_id (merchant_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '商家营销资讯';

-- ====================== 4-11 商家资料与资质审核 ======================
DROP TABLE IF EXISTS t_merchant_profile;
CREATE TABLE t_merchant_profile (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '商家账号ID',
    agency_name VARCHAR(100) NOT NULL COMMENT '旅行社名称',
    legal_person VARCHAR(50) DEFAULT NULL COMMENT '法人姓名',
    license_no VARCHAR(100) NOT NULL COMMENT '营业执照号',
    license_image_url VARCHAR(255) DEFAULT NULL COMMENT '营业执照图片URL',
    contact_name VARCHAR(50) NOT NULL COMMENT '联系人',
    contact_mobile VARCHAR(20) NOT NULL COMMENT '联系人手机号',
    service_phone VARCHAR(20) DEFAULT NULL COMMENT '客服电话',
    address VARCHAR(255) DEFAULT NULL COMMENT '经营地址',
    intro TEXT DEFAULT NULL COMMENT '商家简介',
    audit_status TINYINT NOT NULL DEFAULT 0 COMMENT '审核状态',
    audit_remark VARCHAR(500) DEFAULT NULL COMMENT '审核备注',
    audited_by BIGINT UNSIGNED DEFAULT NULL COMMENT '审核人',
    audited_at DATETIME DEFAULT NULL COMMENT '审核时间',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '商家状态',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_id (user_id),
    UNIQUE KEY uk_license_no (license_no),
    KEY fk_audited_by (audited_by)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '商家资料与资质审核';

-- ====================== 4-12 旅游产品主 ======================
DROP TABLE IF EXISTS t_travel_product;
CREATE TABLE t_travel_product (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    merchant_id BIGINT UNSIGNED NOT NULL COMMENT '商家ID',
    product_name VARCHAR(150) NOT NULL COMMENT '产品名称',
    city_code VARCHAR(20) NOT NULL COMMENT '目的地城市编码',
    category TINYINT NOT NULL DEFAULT 1 COMMENT '产品类型',
    days INT NOT NULL DEFAULT 1 COMMENT '行程天数',
    nights INT NOT NULL DEFAULT 0 COMMENT '行程夜数',
    cover_url VARCHAR(255) DEFAULT NULL COMMENT '封面图URL',
    highlights VARCHAR(500) DEFAULT NULL COMMENT '产品亮点',
    detail_content LONGTEXT NOT NULL COMMENT '图文详情',
    base_price DECIMAL(10,2) NOT NULL COMMENT '基础价格',
    sale_status TINYINT NOT NULL DEFAULT 0 COMMENT '上下架状态',
    audit_status TINYINT NOT NULL DEFAULT 0 COMMENT '审核状态',
    audit_remark VARCHAR(500) DEFAULT NULL COMMENT '审核备注',
    audited_by BIGINT UNSIGNED DEFAULT NULL COMMENT '审核人',
    audited_at DATETIME DEFAULT NULL COMMENT '审核时间',
    sales_count INT NOT NULL DEFAULT 0 COMMENT '累计销量',
    favorite_count INT NOT NULL DEFAULT 0 COMMENT '收藏数',
    view_count INT NOT NULL DEFAULT 0 COMMENT '浏览量',
    complaint_count INT NOT NULL DEFAULT 0 COMMENT '投诉次数',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY fk_merchant_id (merchant_id),
    KEY fk_city_code (city_code),
    KEY fk_audited_by (audited_by)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '旅游产品主';

-- ====================== 4-13 产品图片 ======================
DROP TABLE IF EXISTS t_product_image;
CREATE TABLE t_product_image (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    product_id BIGINT UNSIGNED NOT NULL COMMENT '产品ID',
    image_url VARCHAR(255) NOT NULL COMMENT '图片URL',
    sort_no INT NOT NULL DEFAULT 0 COMMENT '排序',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY fk_product_id (product_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '产品图片';

-- ====================== 4-14 产品班期与库存 ======================
DROP TABLE IF EXISTS t_product_schedule;
CREATE TABLE t_product_schedule (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    product_id BIGINT UNSIGNED NOT NULL COMMENT '产品ID',
    travel_date DATE NOT NULL COMMENT '出发日期',
    sale_price DECIMAL(10,2) NOT NULL COMMENT '该日期售价',
    stock_total INT NOT NULL DEFAULT 0 COMMENT '总库存',
    stock_locked INT NOT NULL DEFAULT 0 COMMENT '锁定库存',
    stock_sold INT NOT NULL DEFAULT 0 COMMENT '已售库存',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_product_date (product_id, travel_date),
    KEY fk_product_id (product_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '产品班期与库存';

-- ====================== 4-15 订单主 ======================
DROP TABLE IF EXISTS t_order;
CREATE TABLE t_order (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    order_no VARCHAR(40) NOT NULL COMMENT '订单号',
    user_id BIGINT UNSIGNED NOT NULL COMMENT '游客用户ID',
    merchant_id BIGINT UNSIGNED NOT NULL COMMENT '商家ID',
    total_amount DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
    pay_amount DECIMAL(10,2) NOT NULL COMMENT '实付金额',
    order_status TINYINT NOT NULL COMMENT '订单状态',
    pay_status TINYINT NOT NULL COMMENT '支付状态',
    source TINYINT NOT NULL DEFAULT 1 COMMENT '订单来源',
    cancel_reason VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
    remark VARCHAR(500) DEFAULT NULL COMMENT '订单备注',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    paid_at DATETIME DEFAULT NULL COMMENT '支付时间',
    accepted_at DATETIME DEFAULT NULL COMMENT '商家接单时间',
    finished_at DATETIME DEFAULT NULL COMMENT '订单完成时间',
    canceled_at DATETIME DEFAULT NULL COMMENT '取消时间',
    updated_at DATETIME NOT NULL COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_order_no (order_no),
    KEY fk_user_id (user_id),
    KEY fk_merchant_id (merchant_id),
    KEY idx_order_status (order_status),
    KEY idx_pay_status (pay_status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单主';

-- ====================== 4-16 订单明细 ======================
DROP TABLE IF EXISTS t_order_item;
CREATE TABLE t_order_item (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    order_id BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
    product_id BIGINT UNSIGNED NOT NULL COMMENT '产品ID',
    schedule_id BIGINT UNSIGNED NOT NULL COMMENT '班期ID',
    product_name VARCHAR(150) NOT NULL COMMENT '下单时产品名称快照',
    travel_date DATE NOT NULL COMMENT '出发日期',
    unit_price DECIMAL(10,2) NOT NULL COMMENT '单价',
    quantity INT NOT NULL DEFAULT 1 COMMENT '数量',
    subtotal_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '小计金额',
    created_at DATETIME NOT NULL COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY fk_order_id (order_id),
    KEY fk_product_id (product_id),
    KEY fk_schedule_id (schedule_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单明细';

-- ====================== 4-17 订单状态流转日志 ======================
DROP TABLE IF EXISTS t_order_log;
CREATE TABLE t_order_log (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    order_id BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
    from_status TINYINT DEFAULT NULL COMMENT '变更前状态',
    to_status TINYINT NOT NULL COMMENT '变更后状态',
    operator_id BIGINT UNSIGNED DEFAULT NULL COMMENT '操作人ID',
    operator_role TINYINT DEFAULT NULL COMMENT '操作人角色',
    action_remark VARCHAR(500) DEFAULT NULL COMMENT '操作备注',
    created_at DATETIME NOT NULL COMMENT '操作时间',
    PRIMARY KEY (id),
    KEY fk_order_id (order_id),
    KEY fk_operator_id (operator_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单状态流转日志';

-- ====================== 4-18 支付流水 ======================
DROP TABLE IF EXISTS t_pay_log;
CREATE TABLE t_pay_log (
    id BIGINT UNSIGNED NOT NULL COMMENT '主键ID',
    order_id BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
    pay_no VARCHAR(40) NOT NULL COMMENT '支付流水号',
    pay_channel TINYINT NOT NULL DEFAULT 9 COMMENT '支付渠道',
    pay_amount DECIMAL(10,2) NOT NULL COMMENT '支付金额',
    pay_status TINYINT DEFAULT NULL COMMENT '支付状态',
    PRIMARY KEY (id),
    UNIQUE KEY uk_pay_no (pay_no),
    KEY fk_order_id (order_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '支付流水';

SET FOREIGN_KEY_CHECKS = 1;`;

const EntityNode = ({ id, data }: NodeProps<EaNodeData>) => {
  const sideSlots = Array.from({ length: SIDE_HANDLE_COUNT }, (_, index) => index);
  const padX = data.paddingX !== undefined ? data.paddingX : 10;
  const padY = data.paddingY !== undefined ? data.paddingY : 3;
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.label);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setNodes } = useReactFlow();

  const commitEdit = (value: string) => {
    const trimmed = value.trim() || data.label;
    const fontSize = data.fontSize ?? 15;
    const pX = data.paddingX ?? 10;
    const pY = data.paddingY ?? 3;
    const textSize = getTextSize(trimmed, fontSize);
    const newWidth  = textSize.width  + pX * 2;
    const newHeight = textSize.height + pY * 2;
    if (data.onChangeLabel) {
      data.onChangeLabel(trimmed);
    } else {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id
            ? { ...n, data: { ...n.data, label: trimmed }, style: { ...n.style, width: newWidth, height: newHeight } }
            : n
        )
      );
    }
    setEditValue(trimmed);
    setIsEditing(false);
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  return (
    <div
      className="ea-entity-node"
      style={{
        borderWidth: data.borderWidth !== undefined ? `${data.borderWidth}px` : undefined,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize !== undefined ? `${data.fontSize}px` : undefined,
        padding: `${padY}px ${padX}px`,
        boxSizing: "border-box"
      }}
      onDoubleClick={(e) => { e.stopPropagation(); setEditValue(data.label); setIsEditing(true); }}
    >
      {sideSlots.map((slot) => (
        <Handle
          key={`left-${slot}`}
          id={`left-${slot}`}
          type="source"
          position={Position.Left}
          style={{ top: `${((slot + 1) * 100) / (SIDE_HANDLE_COUNT + 1)}%` }}
        />
      ))}
      {sideSlots.map((slot) => (
        <Handle
          key={`right-${slot}`}
          id={`right-${slot}`}
          type="source"
          position={Position.Right}
          style={{ top: `${((slot + 1) * 100) / (SIDE_HANDLE_COUNT + 1)}%` }}
        />
      ))}
      {sideSlots.map((slot) => (
        <Handle
          key={`top-${slot}`}
          id={`top-${slot}`}
          type="source"
          position={Position.Top}
          style={{ left: `${((slot + 1) * 100) / (SIDE_HANDLE_COUNT + 1)}%` }}
        />
      ))}
      {sideSlots.map((slot) => (
        <Handle
          key={`bottom-${slot}`}
          id={`bottom-${slot}`}
          type="source"
          position={Position.Bottom}
          style={{ left: `${((slot + 1) * 100) / (SIDE_HANDLE_COUNT + 1)}%` }}
        />
      ))}
      {isEditing ? (
        <input
          className="nodrag nopan"
          ref={inputRef}
          value={editValue}
          onChange={(e) => {
            const val = e.target.value;
            setEditValue(val);
            const tempVal = val || " ";
            const fontSize = data.fontSize ?? 15;
            const pX = data.paddingX ?? 10;
            const pY = data.paddingY ?? 3;
            const textSize = getTextSize(tempVal, fontSize);
            const newWidth  = textSize.width  + pX * 2;
            const newHeight = textSize.height + pY * 2;
            if (data.onChangeLabel) {
              data.onChangeLabel(tempVal);
            } else {
              setNodes((nds) =>
                nds.map((n) =>
                  n.id === id
                    ? { ...n, data: { ...n.data, label: tempVal }, style: { ...n.style, width: newWidth, height: newHeight } }
                    : n
                )
              );
            }
          }}
          onBlur={(e) => commitEdit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitEdit(editValue);
            if (e.key === "Escape") setIsEditing(false);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            fontFamily: "inherit",
            fontSize: "inherit",
            border: "none",
            outline: "none",
            background: "transparent",
            textAlign: "center",
            width: "100%",
            padding: 0,
            cursor: "text"
          }}
        />
      ) : (
        <span title="双击编辑" style={{ cursor: "text" }}>{data.label}</span>
      )}
    </div>
  );
};

const NoGapStraightEdge = ({ id, sourceX, sourceY, targetX, targetY, style }: EdgeProps) => {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const extend = 3;

  const [path] = getStraightPath({
    sourceX: sourceX - ux * extend,
    sourceY: sourceY - uy * extend,
    targetX: targetX + ux * extend,
    targetY: targetY + uy * extend
  });

  return <BaseEdge id={id} path={path} style={style} />;
};

const AttributeNode = ({ id, data }: NodeProps<EaNodeData>) => {
  const padX = data.paddingX !== undefined ? data.paddingX : 10;
  const padY = data.paddingY !== undefined ? data.paddingY : 3;
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.label);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setNodes } = useReactFlow();

  const commitEdit = (value: string) => {
    const trimmed = value.trim() || data.label;
    const fontSize = data.fontSize ?? 13;
    const pX = data.paddingX ?? 10;
    const pY = data.paddingY ?? 3;
    const textSize = getTextSize(trimmed, fontSize);
    const newWidth  = textSize.width  + pX * 2;
    const newHeight = textSize.height + pY * 2;
    if (data.onChangeLabel) {
      data.onChangeLabel(trimmed);
    } else {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id
            ? { ...n, data: { ...n.data, label: trimmed }, style: { ...n.style, width: newWidth, height: newHeight } }
            : n
        )
      );
    }
    setEditValue(trimmed);
    setIsEditing(false);
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  return (
    <div
      className="ea-attribute-node"
      style={{
        borderWidth: data.borderWidth !== undefined ? `${data.borderWidth}px` : undefined,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize !== undefined ? `${data.fontSize}px` : undefined,
        padding: `${padY}px ${padX}px`,
        boxSizing: "border-box"
      }}
      onDoubleClick={(e) => { e.stopPropagation(); setEditValue(data.label); setIsEditing(true); }}
    >
      <Handle id="left" type="target" position={Position.Left} />
      <Handle id="right" type="target" position={Position.Right} />
      <Handle id="top" type="target" position={Position.Top} />
      <Handle id="bottom" type="target" position={Position.Bottom} />
      {isEditing ? (
        <input
          className="nodrag nopan"
          ref={inputRef}
          value={editValue}
          onChange={(e) => {
            const val = e.target.value;
            setEditValue(val);
            const tempVal = val || " ";
            const fontSize = data.fontSize ?? 13;
            const pX = data.paddingX ?? 10;
            const pY = data.paddingY ?? 3;
            const textSize = getTextSize(tempVal, fontSize);
            const newWidth  = textSize.width  + pX * 2;
            const newHeight = textSize.height + pY * 2;
            if (data.onChangeLabel) {
              data.onChangeLabel(tempVal);
            } else {
              setNodes((nds) =>
                nds.map((n) =>
                  n.id === id
                    ? { ...n, data: { ...n.data, label: tempVal }, style: { ...n.style, width: newWidth, height: newHeight } }
                    : n
                )
              );
            }
          }}
          onBlur={(e) => commitEdit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitEdit(editValue);
            if (e.key === "Escape") setIsEditing(false);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            fontFamily: "inherit",
            fontSize: "inherit",
            border: "none",
            outline: "none",
            background: "transparent",
            textAlign: "center",
            width: "100%",
            padding: 0,
            cursor: "text"
          }}
        />
      ) : (
        <span
          className={(data.isKey && data.underlinePrimaryKey) ? "ea-attribute-key" : undefined}
          title="双击编辑"
          style={{ cursor: "text" }}
        >
          {data.label}
        </span>
      )}
    </div>
  );
};


const getHandleSlotIndex = (index: number, count: number): number => {
  if (count <= 1) {
    return Math.floor(SIDE_HANDLE_COUNT / 2);
  }

  const raw = Math.round((((index + 1) * (SIDE_HANDLE_COUNT + 1)) / (count + 1)) - 1);
  return Math.max(2, Math.min(SIDE_HANDLE_COUNT - 3, raw));
};

const hasLargeAttributeEntity = (graph: ErGraph): boolean => graph.entities.some((entity) => entity.fields.length > 12);

const resolveDirectionByAngle = (angle: number): Direction => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  if (Math.abs(cos) >= Math.abs(sin)) {
    return cos >= 0 ? "right" : "left";
  }

  return sin >= 0 ? "bottom" : "top";
};

const getHandleForAngle = (
  angle: number,
  w: number,
  h: number,
  sideHandleCount: number
): { direction: Direction; slotIndex: number } => {
  let normAngle = angle % (2 * Math.PI);
  if (normAngle < 0) normAngle += 2 * Math.PI;

  const cos = Math.cos(normAngle);
  const sin = Math.sin(normAngle);
  const tan = sin / (cos || 1e-10);

  const rectRatio = h / (w || 1);

  if (Math.abs(tan) <= rectRatio) {
    if (cos >= 0) {
      const y = (w / 2) * tan;
      const f = (y + h / 2) / h;
      const slotIndex = Math.max(2, Math.min(sideHandleCount - 3, Math.round(f * (sideHandleCount + 1)) - 1));
      return { direction: "right", slotIndex };
    } else {
      const y = -(w / 2) * tan;
      const f = (y + h / 2) / h;
      const slotIndex = Math.max(2, Math.min(sideHandleCount - 3, Math.round(f * (sideHandleCount + 1)) - 1));
      return { direction: "left", slotIndex };
    }
  } else {
    if (sin >= 0) {
      const x = (h / 2) / tan;
      const f = (x + w / 2) / w;
      const slotIndex = Math.max(2, Math.min(sideHandleCount - 3, Math.round(f * (sideHandleCount + 1)) - 1));
      return { direction: "bottom", slotIndex };
    } else {
      const x = -(h / 2) / tan;
      const f = (x + w / 2) / w;
      const slotIndex = Math.max(2, Math.min(sideHandleCount - 3, Math.round(f * (sideHandleCount + 1)) - 1));
      return { direction: "top", slotIndex };
    }
  }
};

const sortAndFillSideSlots = (attributes: LocalAttributeLayout[]): LocalAttributeLayout[] => {
  const grouped: Record<Direction, LocalAttributeLayout[]> = {
    top: [],
    right: [],
    bottom: [],
    left: []
  };

  attributes.forEach((attribute) => {
    grouped[attribute.direction].push(attribute);
  });

  grouped.top.sort((a, b) => a.rect.x - b.rect.x);
  grouped.bottom.sort((a, b) => a.rect.x - b.rect.x);
  grouped.left.sort((a, b) => a.rect.y - b.rect.y);
  grouped.right.sort((a, b) => a.rect.y - b.rect.y);

  (Object.keys(grouped) as Direction[]).forEach((direction) => {
    const side = grouped[direction];
    side.forEach((attribute, index) => {
      attribute.slotIndex = index;
      attribute.sideCount = side.length;
    });
  });

  return attributes;
};

const layoutLargeAttributeEntity = (
  entityWidth: number,
  entityHeight: number,
  fields: Array<{ fieldName: string; label: string; width: number; height: number; isKey: boolean }>,
  edgeLength: number = 54
): LocalAttributeLayout[] => {
  const widestAttribute = fields.reduce((max, field) => Math.max(max, field.width), 142);
  const totalTangentialNeed = fields.reduce((sum, field) => sum + field.width + ATTRIBUTE_HORIZONTAL_GAP, 0);
  const trackCount = Math.max(2, Math.ceil(fields.length / LARGE_ATTRS_PER_TRACK));
  const angleStep = (Math.PI * 2) / fields.length;
  const baseRadiusX = Math.max(entityWidth / 2 + widestAttribute + edgeLength - 10, totalTangentialNeed / (2 * Math.PI) + widestAttribute * 0.22);
  const maxAttrHeight = fields.reduce((max, field) => Math.max(max, field.height), 17);
  const baseRadiusY = Math.max(entityHeight / 2 + maxAttrHeight + edgeLength - 8, baseRadiusX * 0.68);

  const attributes = fields.map((field, index) => {
    const trackIndex = index % trackCount;
    const phaseOffset = (trackIndex - (trackCount - 1) / 2) * (angleStep / (trackCount + 1));
    const angle = -Math.PI / 2 + index * angleStep + phaseOffset;
    const radiusX = baseRadiusX + trackIndex * LARGE_ATTR_TRACK_GAP_X;
    const radiusY = baseRadiusY + trackIndex * LARGE_ATTR_TRACK_GAP_Y;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const centerX = Math.sign(cos || 1) * radiusX * Math.sqrt(Math.abs(cos));
    const centerY = Math.sign(sin || 1) * radiusY * Math.sqrt(Math.abs(sin));

    return {
      fieldName: field.fieldName,
      label: field.label,
      width: field.width,
      height: field.height,
      rect: {
        x: centerX - field.width / 2,
        y: centerY - field.height / 2,
        width: field.width,
        height: field.height
      },
      direction: resolveDirectionByAngle(angle),
      slotIndex: 0,
      sideCount: 0,
      isKey: field.isKey
    };
  });

  return sortAndFillSideSlots(attributes);
};

const sumWithGap = (values: number[], gap: number): number => {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) + gap * (values.length - 1);
};

const layoutEntityCluster = (
  entity: ErGraph["entities"][number],
  options: EaGenerateOptions = DEFAULT_GENERATE_OPTIONS
): EntityClusterLayout => {
  const entityLabel = normalizeEntityLabel(entity.tableComment?.trim() || entity.tableName);
  const entityFontSize = options.entityFontSize ?? 15;
  const entityTextSize = getTextSize(entityLabel, entityFontSize);
  const entPaddingXVal = options.entityPaddingX ?? 10;
  const entPaddingYVal = options.entityPaddingY ?? 3;
  const attrPaddingXVal = options.attributePaddingX ?? 10;
  const attrPaddingYVal = options.attributePaddingY ?? 3;
  const entityWidth = entityTextSize.width + entPaddingXVal * 2;
  const entityHeight = entityTextSize.height + entPaddingYVal * 2;

  const entityRect: Rect = {
    x: -entityWidth / 2,
    y: -entityHeight / 2,
    width: entityWidth,
    height: entityHeight
  };

  const overrides = options.layoutOverrides?.[entity.tableName];
  const attributeCount = entity.fields.length;
  const directionsCount = overrides?.directionsCount ?? Math.min(4, Math.max(1, attributeCount));

  const maxAttrsPerSide = Math.ceil(attributeCount / directionsCount);
  const recommendedEdgeLength = attributeCount <= 8 ? 20 : Math.max(60, 40 + (maxAttrsPerSide - 1) * 20);
  const edgeLength = overrides?.edgeLength ?? recommendedEdgeLength;

  let cycle: Direction[];
  if (directionsCount === 1) {
    cycle = ["right"];
  } else if (directionsCount === 2) {
    cycle = ["left", "right"];
  } else if (directionsCount === 3) {
    cycle = ["left", "top", "right"];
  } else {
    cycle = ["top", "right", "bottom", "left"];
  }

  const fieldsByDirection: Record<Direction, Array<{ fieldName: string; label: string; width: number; height: number; isKey: boolean }>> = {
    top: [],
    right: [],
    bottom: [],
    left: []
  };

  const orderedFields = [
    ...entity.fields.filter((field) => field.isPrimaryKey),
    ...entity.fields.filter((field) => !field.isPrimaryKey)
  ];

  const attributeFontSize = options.attributeFontSize ?? 13;

  orderedFields.forEach((field, index) => {
    const direction = cycle[index % cycle.length];
    const label = field.comment?.trim() || field.name;
    const attrTextSize = getTextSize(label, attributeFontSize);
    fieldsByDirection[direction].push({
      fieldName: field.name,
      label: label,
      width: attrTextSize.width + attrPaddingXVal * 2,
      height: attrTextSize.height + attrPaddingYVal * 2,
      isKey: field.isPrimaryKey
    });
  });

  const attributes: LocalAttributeLayout[] =
    options.beautifyLargeAttributeEntities && orderedFields.length > 12
      ? layoutLargeAttributeEntity(
        entityWidth,
        entityHeight,
        orderedFields.map((field) => {
          const label = field.comment?.trim() || field.name;
          const attrTextSize = getTextSize(label, attributeFontSize);
          return {
            fieldName: field.name,
            label: label,
            width: attrTextSize.width + attrPaddingXVal * 2,
            height: attrTextSize.height + attrPaddingYVal * 2,
            isKey: field.isPrimaryKey
          };
        }),
        edgeLength
      )
      : (() => {
          const attributeCount = orderedFields.length;
          if (attributeCount > 4) {
            // Circle/ellipse layout for N > 4 attributes
            const attrWidths = orderedFields.map((field) => {
              const label = field.comment?.trim() || field.name;
              const attrTextSize = getTextSize(label, attributeFontSize);
              return attrTextSize.width + attrPaddingXVal * 2;
            });
            const attrHeights = orderedFields.map((field) => {
              const label = field.comment?.trim() || field.name;
              const attrTextSize = getTextSize(label, attributeFontSize);
              return attrTextSize.height + attrPaddingYVal * 2;
            });

            const gap = options.attributeGap ?? 3;

            // Calculate a safe radius using the mathematical no-overlap formula
            const k = 1.5; // Aspect ratio of the layout ellipse
            let R_no_overlap = 0;
            for (let i = 0; i < attributeCount; i++) {
              const next = (i + 1) % attributeCount;
              const angle1 = -Math.PI / 2 + (2 * Math.PI * i) / attributeCount;
              const angle2 = -Math.PI / 2 + (2 * Math.PI * next) / attributeCount;

              const dcos = Math.abs(Math.cos(angle1) - Math.cos(angle2));
              const dsin = Math.abs(Math.sin(angle1) - Math.sin(angle2));

              const rWidth = dcos < 1e-5 ? Number.POSITIVE_INFINITY : (gap + (attrWidths[i] + attrWidths[next]) / 2) / (k * dcos);
              const rHeight = dsin < 1e-5 ? Number.POSITIVE_INFINITY : (gap + (attrHeights[i] + attrHeights[next]) / 2) / dsin;

              const rPair = Math.min(rWidth, rHeight);
              if (rPair > R_no_overlap) {
                R_no_overlap = rPair;
              }
            }

            const baseRx = entityWidth / 2 + 25 + Math.max(...attrWidths) / 2;
            const baseRy = entityHeight / 2 + 25 + Math.max(...attrHeights) / 2;

            const Ry = Math.max(baseRy, R_no_overlap);
            const Rx = Math.max(baseRx, Ry * k);

            const result: LocalAttributeLayout[] = orderedFields.map((field, i) => {
              const label = field.comment?.trim() || field.name;
              const w = attrWidths[i];
              const h = attrHeights[i];

              // Distribute angles starting from -PI/2 (top) clockwise
              let angle = -Math.PI / 2 + (2 * Math.PI * i) / attributeCount;
              if (angle < 0) angle += 2 * Math.PI;
              if (angle >= 2 * Math.PI) angle -= 2 * Math.PI;

              const rawX = Rx * Math.cos(angle);
              const rawY = Ry * Math.sin(angle);

              // Determine direction and exact slot index based on rectangle intersection
              const handleInfo = getHandleForAngle(angle, entityWidth, entityHeight, SIDE_HANDLE_COUNT);

              return {
                fieldName: field.name,
                label,
                width: w,
                height: h,
                rect: {
                  x: rawX - w / 2,
                  y: rawY - h / 2,
                  width: w,
                  height: h
                },
                direction: handleInfo.direction,
                slotIndex: handleInfo.slotIndex,
                sideCount: SIDE_HANDLE_COUNT,
                isKey: field.isPrimaryKey
              };
            });

            return result;
          } else {
            const result: LocalAttributeLayout[] = [];

        const topWidths = fieldsByDirection.top.map((item) => item.width);
        const topTotalWidth = sumWithGap(topWidths, ATTRIBUTE_HORIZONTAL_GAP);
        let topCursorX = -topTotalWidth / 2;
        fieldsByDirection.top.forEach((item, index) => {
          result.push({
            fieldName: item.fieldName,
            label: item.label,
            width: item.width,
            height: item.height,
            rect: {
              x: topCursorX,
              y: -entityHeight / 2 - edgeLength - item.height,
              width: item.width,
              height: item.height
            },
            direction: "top",
            slotIndex: index,
            sideCount: fieldsByDirection.top.length,
            isKey: item.isKey
          });
          topCursorX += item.width + ATTRIBUTE_HORIZONTAL_GAP;
        });

        const bottomWidths = fieldsByDirection.bottom.map((item) => item.width);
        const bottomTotalWidth = sumWithGap(bottomWidths, ATTRIBUTE_HORIZONTAL_GAP);
        let bottomCursorX = -bottomTotalWidth / 2;
        fieldsByDirection.bottom.forEach((item, index) => {
          result.push({
            fieldName: item.fieldName,
            label: item.label,
            width: item.width,
            height: item.height,
            rect: {
              x: bottomCursorX,
              y: entityHeight / 2 + edgeLength,
              width: item.width,
              height: item.height
            },
            direction: "bottom",
            slotIndex: index,
            sideCount: fieldsByDirection.bottom.length,
            isKey: item.isKey
          });
          bottomCursorX += item.width + ATTRIBUTE_HORIZONTAL_GAP;
        });

        const leftHeights = fieldsByDirection.left.map((item) => item.height);
        const leftTotalHeight = sumWithGap(leftHeights, ATTRIBUTE_VERTICAL_GAP);
        let leftCursorY = -leftTotalHeight / 2;
        fieldsByDirection.left.forEach((item, index) => {
          result.push({
            fieldName: item.fieldName,
            label: item.label,
            width: item.width,
            height: item.height,
            rect: {
              x: -entityWidth / 2 - edgeLength - item.width,
              y: leftCursorY,
              width: item.width,
              height: item.height
            },
            direction: "left",
            slotIndex: index,
            sideCount: fieldsByDirection.left.length,
            isKey: item.isKey
          });
          leftCursorY += item.height + ATTRIBUTE_VERTICAL_GAP;
        });

        const rightHeights = fieldsByDirection.right.map((item) => item.height);
        const rightTotalHeight = sumWithGap(rightHeights, ATTRIBUTE_VERTICAL_GAP);
        let rightCursorY = -rightTotalHeight / 2;
        fieldsByDirection.right.forEach((item, index) => {
          result.push({
            fieldName: item.fieldName,
            label: item.label,
            width: item.width,
            height: item.height,
            rect: {
              x: entityWidth / 2 + edgeLength,
              y: rightCursorY,
              width: item.width,
              height: item.height
            },
            direction: "right",
            slotIndex: index,
            sideCount: fieldsByDirection.right.length,
            isKey: item.isKey
          });
          rightCursorY += item.height + ATTRIBUTE_VERTICAL_GAP;
        });

        return result;
      }
      })();

  const bounds = [entityRect, ...attributes.map((item) => item.rect)].reduce(
    (acc, rect) => ({
      minX: Math.min(acc.minX, rect.x),
      minY: Math.min(acc.minY, rect.y),
      maxX: Math.max(acc.maxX, rect.x + rect.width),
      maxY: Math.max(acc.maxY, rect.y + rect.height)
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      minY: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      maxY: Number.NEGATIVE_INFINITY
    }
  );

  const shiftX = CLUSTER_PADDING - bounds.minX;
  const shiftY = CLUSTER_PADDING - bounds.minY;

  return {
    entity: {
      id: entity.id,
      type: "eaEntity",
      position: {
        x: snap(entityRect.x + shiftX),
        y: snap(entityRect.y + shiftY)
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      data: {
        label: entityLabel,
        kind: "entity"
      },
      style: {
        width: entityWidth,
        height: entityHeight
      }
    },
    attributes: attributes.map((item) => ({
      ...item,
      rect: {
        ...item.rect,
        x: snap(item.rect.x + shiftX),
        y: snap(item.rect.y + shiftY)
      }
    })),
    width: snap(bounds.maxX - bounds.minX + CLUSTER_PADDING * 2),
    height: snap(bounds.maxY - bounds.minY + CLUSTER_PADDING * 2)
  };
};

const layoutSingleClusterInPlace = (
  entityNode: Node<EaNodeData>,
  attrNodes: Node<EaNodeData>[],
  options: EaGenerateOptions
): {
  entityNode: Node<EaNodeData>;
  attrNodes: Node<EaNodeData>[];
  edgeUpdates: Record<string, { sourceHandle: string; targetHandle: string }>;
} => {
  const entityWidth = Number(entityNode.style?.width) || 120;
  const entityHeight = Number(entityNode.style?.height) || 40;


  const overrides = options.layoutOverrides?.[entityNode.id];
  const attributeCount = attrNodes.length;
  const directionsCount = overrides?.directionsCount ?? Math.min(4, Math.max(1, attributeCount));

  const maxAttrsPerSide = Math.ceil(attributeCount / directionsCount);
  const recommendedEdgeLength = attributeCount <= 8 ? 20 : Math.max(60, 40 + (maxAttrsPerSide - 1) * 20);
  const edgeLength = overrides?.edgeLength ?? recommendedEdgeLength;

  let cycle: Direction[];
  if (directionsCount === 1) {
    cycle = ["right"];
  } else if (directionsCount === 2) {
    cycle = ["left", "right"];
  } else if (directionsCount === 3) {
    cycle = ["left", "top", "right"];
  } else {
    cycle = ["top", "right", "bottom", "left"];
  }

  const fieldsByDirection: Record<Direction, Array<{ id: string; label: string; width: number; height: number; isKey: boolean }>> = {
    top: [],
    right: [],
    bottom: [],
    left: []
  };

  const orderedAttrs = [
    ...attrNodes.filter((n) => n.data.isKey),
    ...attrNodes.filter((n) => !n.data.isKey)
  ];

  orderedAttrs.forEach((attrNode, index) => {
    const direction = cycle[index % cycle.length];
    fieldsByDirection[direction].push({
      id: attrNode.id,
      label: attrNode.data.label,
      width: Number(attrNode.style?.width) || 80,
      height: Number(attrNode.style?.height) || 30,
      isKey: attrNode.data.isKey || false
    });
  });

  const attributes: Array<{ id: string; label: string; width: number; height: number; rect: Rect; direction: Direction; slotIndex: number; sideCount: number; isKey: boolean }> = (() => {
    const attributeCount = orderedAttrs.length;
    if (attributeCount > 4) {
      // Circle/ellipse layout for N > 4
      const attrWidths = orderedAttrs.map((n) => Number(n.style?.width) || 80);
      const attrHeights = orderedAttrs.map((n) => Number(n.style?.height) || 30);

      const gap = options.attributeGap ?? 3;

      // Calculate a safe radius using the mathematical no-overlap formula
      const k = 1.5; // Aspect ratio of the layout ellipse
      let R_no_overlap = 0;
      for (let i = 0; i < attributeCount; i++) {
        const next = (i + 1) % attributeCount;
        const angle1 = -Math.PI / 2 + (2 * Math.PI * i) / attributeCount;
        const angle2 = -Math.PI / 2 + (2 * Math.PI * next) / attributeCount;

        const dcos = Math.abs(Math.cos(angle1) - Math.cos(angle2));
        const dsin = Math.abs(Math.sin(angle1) - Math.sin(angle2));

        const rWidth = dcos < 1e-5 ? Number.POSITIVE_INFINITY : (gap + (attrWidths[i] + attrWidths[next]) / 2) / (k * dcos);
        const rHeight = dsin < 1e-5 ? Number.POSITIVE_INFINITY : (gap + (attrHeights[i] + attrHeights[next]) / 2) / dsin;

        const rPair = Math.min(rWidth, rHeight);
        if (rPair > R_no_overlap) {
          R_no_overlap = rPair;
        }
      }

      const baseRx = entityWidth / 2 + 25 + Math.max(...attrWidths) / 2;
      const baseRy = entityHeight / 2 + 25 + Math.max(...attrHeights) / 2;

      const Ry = Math.max(baseRy, R_no_overlap);
      const Rx = Math.max(baseRx, Ry * k);

      const result = orderedAttrs.map((attrNode, i) => {
        const w = attrWidths[i];
        const h = attrHeights[i];

        let angle = -Math.PI / 2 + (2 * Math.PI * i) / attributeCount;
        if (angle < 0) angle += 2 * Math.PI;
        if (angle >= 2 * Math.PI) angle -= 2 * Math.PI;

        const rawX = Rx * Math.cos(angle);
        const rawY = Ry * Math.sin(angle);

        const handleInfo = getHandleForAngle(angle, entityWidth, entityHeight, SIDE_HANDLE_COUNT);

        return {
          id: attrNode.id,
          label: attrNode.data.label,
          width: w,
          height: h,
          rect: {
            x: rawX - w / 2,
            y: rawY - h / 2,
            width: w,
            height: h
          },
          direction: handleInfo.direction,
          slotIndex: handleInfo.slotIndex,
          sideCount: SIDE_HANDLE_COUNT,
          isKey: attrNode.data.isKey || false
        };
      });

      return result;
    } else {
      const result: any[] = [];

    const topWidths = fieldsByDirection.top.map((item) => item.width);
    const topTotalWidth = sumWithGap(topWidths, ATTRIBUTE_HORIZONTAL_GAP);
    let topCursorX = -topTotalWidth / 2;
    fieldsByDirection.top.forEach((item, index) => {
      result.push({
        ...item,
        rect: {
          x: topCursorX,
          y: -entityHeight / 2 - edgeLength - item.height,
          width: item.width,
          height: item.height
        },
        direction: "top",
        slotIndex: index,
        sideCount: fieldsByDirection.top.length
      });
      topCursorX += item.width + ATTRIBUTE_HORIZONTAL_GAP;
    });

    const bottomWidths = fieldsByDirection.bottom.map((item) => item.width);
    const bottomTotalWidth = sumWithGap(bottomWidths, ATTRIBUTE_HORIZONTAL_GAP);
    let bottomCursorX = -bottomTotalWidth / 2;
    fieldsByDirection.bottom.forEach((item, index) => {
      result.push({
        ...item,
        rect: {
          x: bottomCursorX,
          y: entityHeight / 2 + edgeLength,
          width: item.width,
          height: item.height
        },
        direction: "bottom",
        slotIndex: index,
        sideCount: fieldsByDirection.bottom.length
      });
      bottomCursorX += item.width + ATTRIBUTE_HORIZONTAL_GAP;
    });

    const leftHeights = fieldsByDirection.left.map((item) => item.height);
    const leftTotalHeight = sumWithGap(leftHeights, ATTRIBUTE_VERTICAL_GAP);
    let leftCursorY = -leftTotalHeight / 2;
    fieldsByDirection.left.forEach((item, index) => {
      result.push({
        ...item,
        rect: {
          x: -entityWidth / 2 - edgeLength - item.width,
          y: leftCursorY,
          width: item.width,
          height: item.height
        },
        direction: "left",
        slotIndex: index,
        sideCount: fieldsByDirection.left.length
      });
      leftCursorY += item.height + ATTRIBUTE_VERTICAL_GAP;
    });

    const rightHeights = fieldsByDirection.right.map((item) => item.height);
    const rightTotalHeight = sumWithGap(rightHeights, ATTRIBUTE_VERTICAL_GAP);
    let rightCursorY = -rightTotalHeight / 2;
    fieldsByDirection.right.forEach((item, index) => {
      result.push({
        ...item,
        rect: {
          x: entityWidth / 2 + edgeLength,
          y: rightCursorY,
          width: item.width,
          height: item.height
        },
        direction: "right",
        slotIndex: index,
        sideCount: fieldsByDirection.right.length
      });
      rightCursorY += item.height + ATTRIBUTE_VERTICAL_GAP;
    });

      return result;
    }
  })();

  const currentEntityX = entityNode.position.x;
  const currentEntityY = entityNode.position.y;

  const updatedEntityNode = {
    ...entityNode,
    position: {
      x: snap(currentEntityX),
      y: snap(currentEntityY)
    }
  };

  const edgeUpdates: Record<string, { sourceHandle: string; targetHandle: string }> = {};

  const updatedAttrNodes = attrNodes.map((attrNode) => {
    const layoutAttr = attributes.find((a) => a.id === attrNode.id);
    if (!layoutAttr) return attrNode;

    const targetHandle =
      layoutAttr.direction === "top"
        ? "bottom"
        : layoutAttr.direction === "right"
          ? "left"
          : layoutAttr.direction === "bottom"
            ? "top"
            : "right";

    const sourcePosition =
      layoutAttr.direction === "top"
        ? Position.Top
        : layoutAttr.direction === "right"
          ? Position.Right
          : layoutAttr.direction === "bottom"
            ? Position.Bottom
            : Position.Left;

    const edgeId = `${entityNode.id}-${attrNode.id}`;
    edgeUpdates[edgeId] = {
      sourceHandle: `${sourcePosition.toLowerCase()}-${getHandleSlotIndex(layoutAttr.slotIndex, layoutAttr.sideCount)}`,
      targetHandle
    };

    return {
      ...attrNode,
      position: {
        x: snap(currentEntityX + layoutAttr.rect.x),
        y: snap(currentEntityY + layoutAttr.rect.y)
      },
      sourcePosition: targetHandle === "top" ? Position.Top : targetHandle === "right" ? Position.Right : targetHandle === "bottom" ? Position.Bottom : Position.Left,
      targetPosition: targetHandle === "top" ? Position.Top : targetHandle === "right" ? Position.Right : targetHandle === "bottom" ? Position.Bottom : Position.Left
    };
  });

  return {
    entityNode: updatedEntityNode,
    attrNodes: updatedAttrNodes,
    edgeUpdates
  };
};

const graphToEntityAttributeFlow = (
  graph: ErGraph,
  options: EaGenerateOptions = DEFAULT_GENERATE_OPTIONS
): { nodes: Node<EaNodeData>[]; edges: Edge[] } => {
  const nodes: Node<EaNodeData>[] = [];
  const edges: Edge[] = [];
  const clusters = graph.entities.map((entity) => layoutEntityCluster(entity, options));
  const entityCount = clusters.length;
  const cols = Math.max(1, Math.ceil(Math.sqrt(entityCount || 1)));
  const rows = Math.max(1, Math.ceil(entityCount / cols));
  const gapX = 120;
  const gapY = 100;
  const startX = 80;
  const startY = 80;
  const columnWidths = Array.from({ length: cols }, () => 0);
  const rowHeights = Array.from({ length: rows }, () => 0);

  clusters.forEach((cluster, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    columnWidths[col] = Math.max(columnWidths[col], cluster.width);
    rowHeights[row] = Math.max(rowHeights[row], cluster.height);
  });

  const columnOffsets = columnWidths.map((_, col) => {
    const previousWidth = columnWidths.slice(0, col).reduce((sum, width) => sum + width, 0);
    return startX + previousWidth + gapX * col;
  });
  const rowOffsets = rowHeights.map((_, row) => {
    const previousHeight = rowHeights.slice(0, row).reduce((sum, height) => sum + height, 0);
    return startY + previousHeight + gapY * row;
  });

  clusters.forEach((cluster, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const offsetX = columnOffsets[col];
    const offsetY = rowOffsets[row];

    nodes.push({
      ...cluster.entity,
      position: {
        x: cluster.entity.position.x + offsetX,
        y: cluster.entity.position.y + offsetY
      },
      data: {
        ...cluster.entity.data,
        borderWidth: options.entityBorderWidth,
        fontFamily: options.entityFontFamily,
        fontSize: options.entityFontSize,
        paddingX: options.entityPaddingX,
        paddingY: options.entityPaddingY
      },
      style: {
        ...cluster.entity.style
      }
    });

    cluster.attributes.forEach((attribute) => {
      const attrId = `${cluster.entity.id}-attr-${attribute.fieldName}`;
      const targetHandle =
        attribute.direction === "top"
          ? "bottom"
          : attribute.direction === "right"
            ? "left"
            : attribute.direction === "bottom"
              ? "top"
              : "right";
      const sourcePosition =
        attribute.direction === "top"
          ? Position.Top
          : attribute.direction === "right"
            ? Position.Right
            : attribute.direction === "bottom"
              ? Position.Bottom
              : Position.Left;

      nodes.push({
        id: attrId,
        type: "eaAttribute",
        position: {
          x: attribute.rect.x + offsetX,
          y: attribute.rect.y + offsetY
        },
        sourcePosition: targetHandle === "top" ? Position.Top : targetHandle === "right" ? Position.Right : targetHandle === "bottom" ? Position.Bottom : Position.Left,
        targetPosition: targetHandle === "top" ? Position.Top : targetHandle === "right" ? Position.Right : targetHandle === "bottom" ? Position.Bottom : Position.Left,
        data: {
          label: attribute.label,
          kind: "attribute",
          isKey: attribute.isKey,
          underlinePrimaryKey: options.underlinePrimaryKey,
          borderWidth: options.attributeBorderWidth,
          fontFamily: options.attributeFontFamily,
          fontSize: options.attributeFontSize,
          paddingX: options.attributePaddingX,
          paddingY: options.attributePaddingY
        },
        style: {
          width: attribute.width,
          height: attribute.rect.height
        }
      });

      edges.push({
        id: `${cluster.entity.id}-${attrId}`,
        source: cluster.entity.id,
        target: attrId,
        type: "noGap",
        sourceHandle: `${sourcePosition.toLowerCase()}-${getHandleSlotIndex(attribute.slotIndex, attribute.sideCount)}`,
        targetHandle,
        style: {
          stroke: "#111827",
          strokeWidth: options.edgeWidth ?? 1,
          strokeLinecap: "square"
        }
      });
    });
  });

  return { nodes, edges };
};

type ParsedTable = { id: string; label: string };

type InnerFlowProps = {
  nodes: Node<EaNodeData>[];
  edges: Edge[];
  nodeTypes: Record<string, React.ComponentType<any>>;
  edgeTypes: Record<string, React.ComponentType<any>>;
  handleNodesChange: (changes: NodeChange[]) => void;
  handleNodeContextMenu: (event: React.MouseEvent, node: Node) => void;
  handlePaneClick: () => void;
  handlePaneContextMenu: (event: React.MouseEvent) => void;
  locateTargetId: string | null;
  onLocateDone: () => void;
  setNodes: React.Dispatch<React.SetStateAction<Node<EaNodeData>[]>>;
};

const InnerFlow = ({
  nodes,
  edges,
  nodeTypes,
  edgeTypes,
  handleNodesChange,
  handleNodeContextMenu,
  handlePaneClick,
  handlePaneContextMenu,
  locateTargetId,
  onLocateDone,
  setNodes
}: InnerFlowProps) => {
  const { fitView } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const entityNodeIds = useMemo(() => {
    return nodes.filter(n => n.type === 'eaEntity').map(n => n.id).join(',');
  }, [nodes]);

  useEffect(() => {
    if (entityNodeIds) {
      entityNodeIds.split(',').forEach(id => {
        updateNodeInternals(id);
      });
    }
  }, [entityNodeIds, updateNodeInternals]);

  useEffect(() => {
    if (locateTargetId) {
      const timer = setTimeout(() => {
        fitView({ nodes: [{ id: locateTargetId }], duration: 500, padding: 0.35 });
        onLocateDone();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [locateTargetId, fitView, onLocateDone]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const isArrowKey = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
      ].includes(e.key);

      if (!isArrowKey) return;

      e.preventDefault();
      e.stopPropagation();

      const step = e.shiftKey ? 1 : 10;
      let dx = 0;
      let dy = 0;

      if (e.key === "ArrowLeft") dx = -step;
      if (e.key === "ArrowRight") dx = step;
      if (e.key === "ArrowUp") dy = -step;
      if (e.key === "ArrowDown") dy = step;

      setNodes((nds) =>
        nds.map((n) => {
          if (n.selected) {
            return {
              ...n,
              position: {
                x: n.position.x + dx,
                y: n.position.y + dy
              }
            };
          }
          return n;
        })
      );
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [setNodes]);

  const handleNodeDragStart = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      updateNodeInternals(node.id);
    },
    [updateNodeInternals]
  );

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        onNodesChange={handleNodesChange}
        onNodeDragStart={handleNodeDragStart}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={{
          type: "noGap",
          markerEnd: undefined
        }}
        snapToGrid
        snapGrid={[10, 10]}
        onNodeContextMenu={handleNodeContextMenu}
        onPaneClick={handlePaneClick}
        onPaneContextMenu={handlePaneContextMenu}
        panOnDrag={!isSelectionMode}
        selectionOnDrag={isSelectionMode}
      >
        <Controls />
      </ReactFlow>

      <div className="ea-canvas-mode-switcher">
        <button
          type="button"
          className={`ea-canvas-mode-btn ${!isSelectionMode ? "active" : ""}`}
          onClick={() => setIsSelectionMode(false)}
          title="移动画布模式 (Drag to pan canvas)"
        >
          🖐️ 移动画布
        </button>
        <button
          type="button"
          className={`ea-canvas-mode-btn ${isSelectionMode ? "active" : ""}`}
          onClick={() => setIsSelectionMode(true)}
          title="框选模式 (Drag to select nodes)"
        >
          🔍 锁定 & 框选
        </button>
      </div>
    </div>
  );
};

export const EntityAttributeGenerator = () => {
  const [sqlText, setSqlText] = useState(defaultSql);
  const [customLabels, setCustomLabels] = useState<Record<string, string>>({});
  const [nodes, setNodes] = useState<Node<EaNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [parsedTables, setParsedTables] = useState<ParsedTable[]>([]);
  const [selectedTable, setSelectedTable] = useState("");
  const [locateTargetId, setLocateTargetId] = useState<string | null>(null);

  const [entityBorderWidth, setEntityBorderWidth] = useState(1);
  const [attributeBorderWidth, setAttributeBorderWidth] = useState(1);
  const [entityFontFamily, setEntityFontFamily] = useState("SimSun");
  const [attributeFontFamily, setAttributeFontFamily] = useState("SimSun");
  const [entityFontSize, setEntityFontSize] = useState(12);
  const [attributeFontSize, setAttributeFontSize] = useState(12);
  const [entityPaddingX, setEntityPaddingX] = useState(10);
  const [entityPaddingY, setEntityPaddingY] = useState(3);
  const [attributePaddingX, setAttributePaddingX] = useState(10);
  const [attributePaddingY, setAttributePaddingY] = useState(3);
  const [edgeWidth, setEdgeWidth] = useState(1);
  const [underlinePrimaryKey, setUnderlinePrimaryKey] = useState(false);
  const [layoutOverrides, setLayoutOverrides] = useState<Record<string, EntityLayoutOverride>>({});
  const [attributeGap, setAttributeGap] = useState(3);

  type ContextMenuState = {
    visible: boolean;
    x: number;
    y: number;
    entityId: string;
    tableName: string;
    attributeCount: number;
    fieldNames: string[];
    attributes: Array<{ fieldName: string; label: string }>;
  };
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    entityId: "",
    tableName: "",
    attributeCount: 0,
    fieldNames: [],
    attributes: []
  });

  const handleStyles = useMemo(() => {
    let css = "";
    for (let i = 0; i < SIDE_HANDLE_COUNT; i++) {
      const pct = ((i + 1) * 100) / (SIDE_HANDLE_COUNT + 1);
      css += `
        div[data-handleid="left-${i}"].react-flow__handle { top: ${pct}% !important; }
        div[data-handleid="right-${i}"].react-flow__handle { top: ${pct}% !important; }
        div[data-handleid="top-${i}"].react-flow__handle { left: ${pct}% !important; }
        div[data-handleid="bottom-${i}"].react-flow__handle { left: ${pct}% !important; }
      `;
    }
    return css;
  }, []);

  useEffect(() => {
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.type === "eaEntity") {
          const fontSizeVal = entityFontSize;
          const text = node.data.label;
          const textSize = getTextSize(text, fontSizeVal);
          const nextWidth = textSize.width + entityPaddingX * 2;
          const nextHeight = textSize.height + entityPaddingY * 2;
          return {
            ...node,
            data: {
              ...node.data,
              borderWidth: entityBorderWidth,
              fontFamily: entityFontFamily,
              fontSize: entityFontSize,
              paddingX: entityPaddingX,
              paddingY: entityPaddingY
            },
            style: {
              ...node.style,
              width: nextWidth,
              height: nextHeight
            }
          };
        } else if (node.type === "eaAttribute") {
          const fontSizeVal = attributeFontSize;
          const text = node.data.label;
          const textSize = getTextSize(text, fontSizeVal);
          const nextWidth = textSize.width + attributePaddingX * 2;
          const nextHeight = textSize.height + attributePaddingY * 2;
          return {
            ...node,
            data: {
              ...node.data,
              borderWidth: attributeBorderWidth,
              fontFamily: attributeFontFamily,
              fontSize: attributeFontSize,
              paddingX: attributePaddingX,
              paddingY: attributePaddingY,
              underlinePrimaryKey: underlinePrimaryKey
            },
            style: {
              ...node.style,
              width: nextWidth,
              height: nextHeight
            }
          };
        }
        return node;
      })
    );
  }, [
    entityBorderWidth,
    attributeBorderWidth,
    entityFontFamily,
    attributeFontFamily,
    entityFontSize,
    attributeFontSize,
    entityPaddingX,
    entityPaddingY,
    attributePaddingX,
    attributePaddingY,
    underlinePrimaryKey
  ]);

  useEffect(() => {
    setEdges((prevEdges) =>
      prevEdges.map((edge) => ({
        ...edge,
        style: {
          ...edge.style,
          strokeWidth: edgeWidth
        }
      }))
    );
  }, [edgeWidth]);

  const handleNodeLabelChange = useCallback((nodeId: string, newLabel: string) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          const fontSize = n.type === "eaEntity" ? entityFontSize : attributeFontSize;
          const padX = n.type === "eaEntity" ? entityPaddingX : attributePaddingX;
          const padY = n.type === "eaEntity" ? entityPaddingY : attributePaddingY;
          const textSize = getTextSize(newLabel, fontSize);
          return {
            ...n,
            data: { ...n.data, label: newLabel },
            style: {
              ...n.style,
              width: textSize.width + padX * 2,
              height: textSize.height + padY * 2
            }
          };
        }
        return n;
      })
    );

    setCustomLabels((prev) => ({ ...prev, [nodeId]: newLabel }));
  }, [entityFontSize, attributeFontSize, entityPaddingX, attributePaddingX, entityPaddingY, attributePaddingY]);

  const prepareNodes = useCallback((nodesList: Node<EaNodeData>[]) => {
    return nodesList.map((node) => {
      let label = node.data.label;
      let style = node.style;
      if (customLabels[node.id]) {
        label = customLabels[node.id];
        const fontSize = node.type === "eaEntity" ? entityFontSize : attributeFontSize;
        const padX = node.type === "eaEntity" ? entityPaddingX : attributePaddingX;
        const padY = node.type === "eaEntity" ? entityPaddingY : attributePaddingY;
        const textSize = getTextSize(label, fontSize);
        style = {
          ...node.style,
          width: textSize.width + padX * 2,
          height: textSize.height + padY * 2
        };
      }

      return {
        ...node,
        data: {
          ...node.data,
          label,
          onChangeLabel: (newLabel: string) => {
            handleNodeLabelChange(node.id, newLabel);
          }
        },
        style
      };
    });
  }, [customLabels, handleNodeLabelChange, entityFontSize, attributeFontSize, entityPaddingX, attributePaddingX, entityPaddingY, attributePaddingY]);

  const hasResult = nodes.length > 0;
  const hasSelectedNodes = useMemo(() => nodes.some((n) => n.selected), [nodes]);
  const nodeTypes = useMemo(
    () => ({
      eaEntity: EntityNode,
      eaAttribute: AttributeNode
    }),
    []
  );
  const edgeTypes = useMemo(
    () => ({
      noGap: NoGapStraightEdge
    }),
    []
  );

  const generateFlow = useCallback(
    (inputSql: string, options: Partial<EaGenerateOptions> = {}) => {
      const graph = parseMySqlDdlToErGraph(inputSql);
      const mergedOptions: EaGenerateOptions = {
        beautifyLargeAttributeEntities: false,
        entityBorderWidth,
        attributeBorderWidth,
        entityFontFamily,
        attributeFontFamily,
        entityFontSize,
        attributeFontSize,
        entityPaddingX,
        entityPaddingY,
        attributePaddingX,
        attributePaddingY,
        underlinePrimaryKey,
        layoutOverrides,
        attributeGap,
        ...options
      };
      return graphToEntityAttributeFlow(graph, mergedOptions);
    },
    [
      entityBorderWidth,
      attributeBorderWidth,
      entityFontFamily,
      attributeFontFamily,
      entityFontSize,
      attributeFontSize,
      entityPaddingX,
      entityPaddingY,
      attributePaddingX,
      attributePaddingY,
      edgeWidth,
      underlinePrimaryKey,
      layoutOverrides,
      attributeGap
    ]
  );

  useEffect(() => {
    if (nodes.length > 0) {
      try {
        const flow = generateFlow(sqlText);
        setNodes(prepareNodes(flow.nodes));
        setEdges(flow.edges);
      } catch (e) {
        // ignore
      }
    }
  }, [layoutOverrides, generateFlow, prepareNodes]);

  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      if (node.type === "eaEntity") {
        event.preventDefault();
        const attrPrefix = `${node.id}-attr-`;
        const attrNodes = nodes.filter((n) => n.id.startsWith(attrPrefix));
        const fieldNames = attrNodes.map((n) => n.id.slice(attrPrefix.length));
        const attributes = attrNodes.map((n) => ({
          fieldName: n.id.slice(attrPrefix.length),
          label: n.data.label as string
        }));
        setContextMenu({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          entityId: node.id,
          tableName: node.data.label || node.id,
          attributeCount: attrNodes.length,
          fieldNames,
          attributes
        });
      }
    },
    [nodes]
  );

  const handlePaneClick = useCallback(() => {
    setContextMenu((prev) => ({ ...prev, visible: false }));
  }, []);

  const handlePaneContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenu((prev) => ({ ...prev, visible: false }));
  }, []);

  const runGenerate = useCallback((sql: string) => {
    try {
      const graph = parseMySqlDdlToErGraph(sql);
      const tables: ParsedTable[] = graph.entities.map((entity) => ({
        id: entity.id,
        label: normalizeEntityLabel(entity.tableComment?.trim() || entity.tableName)
      }));
      setParsedTables(tables);
      setSelectedTable("");
      const flow = generateFlow(sql);
      setNodes(prepareNodes(flow.nodes));
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setNodes([]);
      setEdges([]);
      setParsedTables([]);
      setSelectedTable("");
      setErrorMessage(error instanceof Error ? error.message : "实体属性图生成失败");
    }
  }, [generateFlow, prepareNodes]);

  const handleGenerate = () => {
    runGenerate(sqlText);
  };

  const handleBeautify = () => {
    if (!hasResult) {
      return;
    }

    try {
      const flow = generateFlow(sqlText);
      setNodes(prepareNodes(flow.nodes));
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "实体属性图美化失败");
    }
  };

  const handleLargeAttributeBeautify = () => {
    try {
      const graph = parseMySqlDdlToErGraph(sqlText);
      if (!hasLargeAttributeEntity(graph)) {
        setErrorMessage("当前没有属性超过12个的实体，无需使用12+属性美化。");
        return;
      }

      const flow = graphToEntityAttributeFlow(graph, {
        beautifyLargeAttributeEntities: true
      });
      setNodes(prepareNodes(flow.nodes));
      setEdges(flow.edges);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "12+属性美化失败");
    }
  };

  const handleReset = () => {
    setSqlText(defaultSql);
    setNodes([]);
    setEdges([]);
    setErrorMessage("");
    setParsedTables([]);
    setSelectedTable("");
    setLocateTargetId(null);
    setCustomLabels({});
    setAttributeGap(3);
  };

  const handleLayoutSelected = useCallback(() => {
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;

    const entityIds = new Set<string>();
    selectedNodes.forEach((node) => {
      if (node.type === "eaEntity") {
        entityIds.add(node.id);
      } else if (node.type === "eaAttribute") {
        const parentId = node.id.split("-attr-")[0];
        if (parentId) {
          entityIds.add(parentId);
        }
      }
    });

    if (entityIds.size === 0) return;

    const edgeHandleUpdates: Record<string, { sourceHandle: string; targetHandle: string }> = {};

    setNodes((currentNodes) => {
      let updatedNodes = [...currentNodes];
      
      entityIds.forEach((entityId) => {
        const entityNode = updatedNodes.find((n) => n.id === entityId);
        if (!entityNode) return;

        const attrNodes = updatedNodes.filter((n) => n.id.startsWith(`${entityId}-attr-`));
        
        const { entityNode: newEntity, attrNodes: newAttrs, edgeUpdates } = layoutSingleClusterInPlace(
          entityNode,
          attrNodes,
          {
            entityBorderWidth,
            attributeBorderWidth,
            entityFontFamily,
            attributeFontFamily,
            entityFontSize,
            attributeFontSize,
            entityPaddingX,
            entityPaddingY,
            attributePaddingX,
            attributePaddingY,
            underlinePrimaryKey,
            layoutOverrides,
            attributeGap,
            beautifyLargeAttributeEntities: false
          }
        );

        Object.assign(edgeHandleUpdates, edgeUpdates);

        updatedNodes = updatedNodes.map((n) => {
          if (n.id === entityId) return newEntity;
          const newAttr = newAttrs.find((an) => an.id === n.id);
          return newAttr || n;
        });
      });

      return updatedNodes;
    });

    setEdges((currentEdges) => {
      return currentEdges.map((edge) => {
        const update = edgeHandleUpdates[edge.id];
        if (update) {
          return {
            ...edge,
            sourceHandle: update.sourceHandle,
            targetHandle: update.targetHandle
          };
        }
        return edge;
      });
    });
  }, [
    nodes,
    entityBorderWidth,
    attributeBorderWidth,
    entityFontFamily,
    attributeFontFamily,
    entityFontSize,
    attributeFontSize,
    entityPaddingX,
    entityPaddingY,
    attributePaddingX,
    attributePaddingY,
    underlinePrimaryKey,
    layoutOverrides,
    attributeGap
  ]);

  const handleExportPng = useCallback(async () => {
    const target = document.getElementById("ea-export-target");
    if (!target) {
      return;
    }

    const dataUrl = await toPng(target, {
      cacheBust: true,
      backgroundColor: "#f3f4f6",
      pixelRatio: 2
    });

    const link = document.createElement("a");
    link.download = `实体属性图-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }, []);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((prevNodes) => applyNodeChanges(changes, prevNodes));
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: handleStyles }} />
      <header className="toolbar">
        <div className="brand">实体属性图生成器</div>
        <div className="toolbar-actions">
          <button type="button" onClick={handleGenerate}>
            生成属性图
          </button>
          {parsedTables.length > 0 && (
            <select
              value={selectedTable}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedTable(id);
                if (id) {
                  setLocateTargetId(id);
                }
              }}
              style={{
                padding: "4px 8px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.3)",
                background: "rgba(255,255,255,0.15)",
                color: "inherit",
                fontSize: "13px",
                cursor: "pointer",
                maxWidth: "200px"
              }}
            >
              <option value="">-- 定位到实体 --</option>
              {parsedTables.map((table) => (
                <option key={table.id} value={table.id}>
                  {table.label}
                </option>
              ))}
            </select>
          )}
          <button type="button" onClick={handleReset}>
            恢复示例
          </button>
          <button type="button" onClick={handleBeautify} disabled={!hasResult}>
            一键美化
          </button>
          <button
            type="button"
            onClick={handleLayoutSelected}
            disabled={!hasSelectedNodes}
            style={
              hasSelectedNodes
                ? {
                    backgroundColor: "#3b82f6",
                    color: "#ffffff",
                    borderColor: "#2563eb",
                    boxShadow: "0 0 8px rgba(59, 130, 246, 0.4)"
                  }
                : undefined
            }
          >
            排版选中
          </button>
          <button type="button" onClick={handleLargeAttributeBeautify}>
            12+属性美化
          </button>
          <button type="button" onClick={() => void handleExportPng()} disabled={!hasResult}>
            导出 PNG
          </button>
        </div>
      </header>

      <section className="workspace">
        <section className="input-panel">
          <h2>MySQL DDL 输入</h2>
          <textarea
            className="code-input sql-input"
            value={sqlText}
            onChange={(event) => setSqlText(event.target.value)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text");
              if (!pasted.trim()) return;
              // 等 React 更新 value 后再生成
              setTimeout(() => runGenerate(pasted), 0);
            }}
            spellCheck={false}
          />
          <p className="usecase-tip">当前生成实体-属性图：实体为矩形，属性为自适应椭圆。</p>
          <p className="usecase-tip">教科书版式：3属性=左上右；4属性=上下左右；更多属性自动按上右下左四边均衡排布。</p>
          {errorMessage ? <p className="error-text">{errorMessage}</p> : null}

          <div className="style-panel" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>图表样式配置</h3>
              <button
                type="button"
                onClick={() => {
                  setEntityBorderWidth(1);
                  setAttributeBorderWidth(1);
                  setEntityFontFamily("SimSun");
                  setAttributeFontFamily("SimSun");
                  setEntityFontSize(12);
                  setAttributeFontSize(12);
                  setEntityPaddingX(10);
                  setEntityPaddingY(3);
                  setAttributePaddingX(10);
                  setAttributePaddingY(3);
                  setEdgeWidth(1);
                  setUnderlinePrimaryKey(false);
                  setLayoutOverrides({});
                  setAttributeGap(3);
                }}
                style={{
                  border: "1px solid #d1d5db",
                  background: "#f9fafb",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer"
                }}
              >
                重置样式
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体边框粗细</span>
                <input
                  type="number"
                  list="ea-border-presets"
                  min={1}
                  max={8}
                  value={entityBorderWidth}
                  onChange={(e) => setEntityBorderWidth(Math.max(1, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性边框粗细</span>
                <input
                  type="number"
                  list="ea-border-presets"
                  min={1}
                  max={8}
                  value={attributeBorderWidth}
                  onChange={(e) => setAttributeBorderWidth(Math.max(1, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体字体</span>
                <select
                  value={entityFontFamily}
                  onChange={(e) => setEntityFontFamily(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                >
                  <option value="SimSun">宋体 (SimSun)</option>
                  <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                  <option value="KaiTi">楷体 (KaiTi)</option>
                  <option value="SimHei">黑体 (SimHei)</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性字体</span>
                <select
                  value={attributeFontFamily}
                  onChange={(e) => setAttributeFontFamily(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                >
                  <option value="SimSun">宋体 (SimSun)</option>
                  <option value="Microsoft YaHei">微软雅黑 (YaHei)</option>
                  <option value="KaiTi">楷体 (KaiTi)</option>
                  <option value="SimHei">黑体 (SimHei)</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体字体大小 (px)</span>
                <input
                  type="number"
                  list="ea-font-size-presets"
                  min={8}
                  max={36}
                  value={entityFontSize}
                  onChange={(e) => setEntityFontSize(Math.max(8, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性字体大小 (px)</span>
                <input
                  type="number"
                  list="ea-font-size-presets"
                  min={8}
                  max={36}
                  value={attributeFontSize}
                  onChange={(e) => setAttributeFontSize(Math.max(8, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体横向内边距 (px)</span>
                <input
                  type="number"
                  list="ea-padding-x-presets"
                  min={0}
                  max={50}
                  value={entityPaddingX}
                  onChange={(e) => setEntityPaddingX(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>实体纵向内边距 (px)</span>
                <input
                  type="number"
                  list="ea-padding-y-presets"
                  min={0}
                  max={50}
                  value={entityPaddingY}
                  onChange={(e) => setEntityPaddingY(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性横向内边距 (px)</span>
                <input
                  type="number"
                  list="ea-padding-x-presets"
                  min={0}
                  max={50}
                  value={attributePaddingX}
                  onChange={(e) => setAttributePaddingX(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性纵向内边距 (px)</span>
                <input
                  type="number"
                  list="ea-padding-y-presets"
                  min={0}
                  max={50}
                  value={attributePaddingY}
                  onChange={(e) => setAttributePaddingY(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>连线粗细 (px)</span>
                <input
                  type="number"
                  list="ea-border-presets"
                  min={1}
                  max={8}
                  value={edgeWidth}
                  onChange={(e) => setEdgeWidth(Math.max(1, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                <span>属性边框之间的距离 (px)</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={attributeGap}
                  onChange={(e) => setAttributeGap(Math.max(0, Number(e.target.value)))}
                  style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
                />
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={underlinePrimaryKey}
                  onChange={(e) => setUnderlinePrimaryKey(e.target.checked)}
                />
                <span>主键带下划线</span>
              </label>
            </div>
          </div>
        </section>

        <section className="canvas-panel ea-canvas-panel" id="ea-export-target">
          {hasResult ? (
            <ReactFlowProvider>
              <InnerFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                handleNodesChange={handleNodesChange}
                handleNodeContextMenu={handleNodeContextMenu}
                handlePaneClick={handlePaneClick}
                handlePaneContextMenu={handlePaneContextMenu}
                locateTargetId={locateTargetId}
                onLocateDone={() => setLocateTargetId(null)}
                setNodes={setNodes}
              />
            </ReactFlowProvider>
          ) : (
            <div className="er-placeholder">
              <p className="placeholder-hint">请先粘贴 MySQL DDL 并点击“生成属性图”。</p>
            </div>
          )}
        </section>
      </section>

      {contextMenu.visible && (
        <div
          style={{
            position: "fixed",
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 1000,
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            padding: "12px",
            minWidth: "240px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            fontSize: "12px"
          }}
        >
          <div style={{ fontWeight: "bold", borderBottom: "1px solid #f3f4f6", paddingBottom: "6px", marginBottom: "4px" }}>
            实体 【{contextMenu.tableName}】 排版配置
          </div>

          <button
            onClick={() => {
              const count = contextMenu.attributeCount;
              const recommendedDirs = count <= 2 ? 2 : count <= 5 ? 3 : 4;
              const maxAttrs = Math.ceil(count / recommendedDirs);
              const recommendedLen = count <= 8 ? 20 : Math.max(60, 40 + (maxAttrs - 1) * 20);

              setLayoutOverrides((prev) => ({
                ...prev,
                [contextMenu.entityId]: {
                  directionsCount: recommendedDirs,
                  edgeLength: recommendedLen
                }
              }));

              setContextMenu((prev) => ({ ...prev, visible: false }));
            }}
            style={{
              backgroundColor: "#3b82f6",
              color: "#ffffff",
              border: "none",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              textAlign: "center"
            }}
          >
            一键自动排版 (推荐配置)
          </button>

          <button
            onClick={() => {
              const attrList = contextMenu.attributes
                .map((a) => `${a.label}(${a.fieldName})`)
                .join('、');
              const text = `${contextMenu.tableName}实体包含${attrList}，如下图x-x所示。`;
              void navigator.clipboard.writeText(text).then(() => {
                alert(`已复制到剪贴板：\n\n${text}`);
              }).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = text;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                alert(`已复制到剪贴板：\n\n${text}`);
              });
            }}
            style={{
              backgroundColor: "#10b981",
              color: "#ffffff",
              border: "none",
              padding: "6px 12px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              textAlign: "center"
            }}
          >
            📋 复制内容
          </button>

          <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span>属性分布方向数 (当前属性数: {contextMenu.attributeCount})</span>
            <select
              value={
                layoutOverrides[contextMenu.entityId]?.directionsCount ??
                (contextMenu.attributeCount <= 2 ? 2 : contextMenu.attributeCount <= 5 ? 3 : 4)
              }
              onChange={(e) => {
                const val = Number(e.target.value);
                setLayoutOverrides((prev) => ({
                  ...prev,
                  [contextMenu.entityId]: {
                    ...prev[contextMenu.entityId],
                    directionsCount: val
                  }
                }));
              }}
              style={{ padding: "4px", borderRadius: "4px", border: "1px solid #d1d5db" }}
            >
              <option value={1}>1个方向 (全部靠右)</option>
              <option value={2}>2个方向 (左右分布)</option>
              <option value={3}>3个方向 (左、上、右分布)</option>
              <option value={4}>4个方向 (上、下、左、右分布)</option>
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span>
              连接线长度 (px)
              <span style={{ color: "#9ca3af", marginLeft: "4px" }}>
                (推荐:{" "}
                {contextMenu.attributeCount <= 8
                  ? 20
                  : Math.max(
                    60,
                    40 +
                    (Math.ceil(
                      contextMenu.attributeCount /
                      (layoutOverrides[contextMenu.entityId]?.directionsCount ??
                        (contextMenu.attributeCount <= 2 ? 2 : contextMenu.attributeCount <= 5 ? 3 : 4))
                    ) -
                      1) *
                    20
                  )}
                px)
              </span>
            </span>
            <input
              type="number"
              min={0}
              max={300}
              value={
                layoutOverrides[contextMenu.entityId]?.edgeLength ??
                (contextMenu.attributeCount <= 8
                  ? 20
                  : Math.max(
                    60,
                    40 +
                    (Math.ceil(
                      contextMenu.attributeCount /
                      (layoutOverrides[contextMenu.entityId]?.directionsCount ??
                        (contextMenu.attributeCount <= 2 ? 2 : contextMenu.attributeCount <= 5 ? 3 : 4))
                    ) -
                      1) *
                    20
                  ))
              }
              onChange={(e) => {
                const val = Math.max(0, Number(e.target.value));
                setLayoutOverrides((prev) => ({
                  ...prev,
                  [contextMenu.entityId]: {
                    ...prev[contextMenu.entityId],
                    edgeLength: val
                  }
                }));
              }}
              style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #d1d5db" }}
            />
          </label>

          <button
            onClick={() => setContextMenu((prev) => ({ ...prev, visible: false }))}
            style={{
              border: "1px solid #d1d5db",
              backgroundColor: "#ffffff",
              padding: "4px",
              borderRadius: "4px",
              cursor: "pointer",
              marginTop: "4px"
            }}
          >
            关闭
          </button>
        </div>
      )}
    </>
  );
};
