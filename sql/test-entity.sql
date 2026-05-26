SET NAMES utf8mb4;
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

SET FOREIGN_KEY_CHECKS = 1;