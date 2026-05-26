-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: employment_tracking
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `employment_tracking`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `employment_tracking` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `employment_tracking`;

--
-- Table structure for table `application`
--

DROP TABLE IF EXISTS `application`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `application` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL COMMENT '关联student_info.id',
  `position_id` bigint NOT NULL COMMENT '关联position.id',
  `resume_snapshot` text COMMENT '简历快照(JSON)',
  `status` enum('PENDING','RESUME_PASSED','RESUME_REJECTED','INTERVIEW_INVITED','INTERVIEW_PASSED','INTERVIEW_FAILED','OFFER_SENT') DEFAULT 'PENDING' COMMENT '状态',
  `apply_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_student_position` (`student_id`,`position_id`),
  KEY `idx_student_id` (`student_id`),
  KEY `idx_position_id` (`position_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `application_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `student_info` (`id`) ON DELETE CASCADE,
  CONSTRAINT `application_ibfk_2` FOREIGN KEY (`position_id`) REFERENCES `position` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='投递申请表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `application`
--

LOCK TABLES `application` WRITE;
/*!40000 ALTER TABLE `application` DISABLE KEYS */;
INSERT INTO `application` VALUES (1,2,1,NULL,'RESUME_PASSED','2026-04-15 22:36:33','2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,4,3,'{\"name\":\"赵六\",\"major\":\"计算机科学与技术\",\"gpa\":\"3.6/4.0\"}','RESUME_PASSED','2024-09-15 14:30:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(3,5,7,'{\"name\":\"孙七\",\"major\":\"会计学\",\"gpa\":\"3.4/4.0\"}','INTERVIEW_INVITED','2024-09-16 09:20:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(4,6,9,'{\"name\":\"周八\",\"major\":\"日语\",\"level\":\"N1\"}','PENDING','2024-09-17 11:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(5,7,6,'{\"name\":\"吴九\",\"major\":\"会计学\",\"cert\":\"初级会计\"}','RESUME_REJECTED','2024-09-18 16:45:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(6,8,5,'{\"name\":\"郑十\",\"major\":\"金融学\",\"cfa\":\"一级通过\"}','INTERVIEW_PASSED','2024-09-19 10:15:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(7,9,10,'{\"name\":\"陈晓明\",\"major\":\"通信工程\",\"project\":\"5G协议\"}','OFFER_SENT','2024-09-20 13:30:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(8,10,8,'{\"name\":\"林小红\",\"major\":\"电子信息工程\",\"skill\":\"FPGA\"}','PENDING','2024-09-21 15:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(9,11,11,'{\"name\":\"黄大力\",\"major\":\"机械设计制造\",\"skill\":\"SolidWorks\"}','RESUME_PASSED','2024-09-22 09:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(10,12,12,'{\"name\":\"杨美玲\",\"major\":\"车辆工程\",\"project\":\"BMS\"}','INTERVIEW_INVITED','2024-09-23 14:20:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(11,13,4,'{\"name\":\"刘志远\",\"major\":\"信息与计算科学\",\"skill\":\"Python\"}','INTERVIEW_FAILED','2024-09-24 11:30:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(12,1,1,'{\"name\":\"张三\",\"major\":\"软件工程\",\"gpa\":\"3.5/4.0\"}','INTERVIEW_INVITED','2024-09-25 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(13,2,2,'{\"name\":\"李四\",\"major\":\"软件工程\",\"gpa\":\"3.2/4.0\"}','RESUME_PASSED','2024-09-26 16:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `application` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `article`
--

DROP TABLE IF EXISTS `article`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `article` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL COMMENT '标题',
  `type` enum('ANNOUNCEMENT','POLICY','GUIDANCE') NOT NULL COMMENT '类型',
  `content` longtext NOT NULL COMMENT '内容(HTML)',
  `is_top` tinyint(1) DEFAULT '0' COMMENT '是否置顶',
  `status` enum('DRAFT','PUBLISHED') DEFAULT 'PUBLISHED' COMMENT '状态',
  `author_id` bigint NOT NULL COMMENT '作者ID',
  `publish_time` datetime DEFAULT NULL COMMENT '发布时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  KEY `idx_is_top` (`is_top`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='文章公告表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `article`
--

LOCK TABLES `article` WRITE;
/*!40000 ALTER TABLE `article` DISABLE KEYS */;
INSERT INTO `article` VALUES (1,'欢迎使用毕业生就业跟踪系统','ANNOUNCEMENT','<h2>欢迎使用</h2><p>本系统为毕业生提供便捷的就业信息管理和职位投递服务。</p>',1,'PUBLISHED',1,'2026-04-15 22:36:33','2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,'就业指导政策说明','POLICY','<h2>政策说明</h2><p>根据教育部相关规定，毕业生应及时填报就业信息。</p>',0,'PUBLISHED',1,'2026-04-15 22:36:33','2026-04-15 22:36:33','2026-04-15 22:36:33'),(3,'2024届毕业生就业政策解读','POLICY','<h2>一、就业补贴政策</h2><p>2024届毕业生可享受以下就业补贴...</p><h2>二、创业扶持</h2><p>高校毕业生创业可申请最高30万元担保贷款...</p>',1,'PUBLISHED',1,'2024-09-01 08:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(4,'面试技巧：如何在群面中脱颖而出','GUIDANCE','<h2>群面攻略</h2><p>1. 积极发言但不要打断他人</p><p>2. 展现团队协作能力</p><p>3. 注意时间管理</p><p>4. 总结陈词要有逻辑</p>',0,'PUBLISHED',1,'2024-09-05 10:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(5,'关于开展2024届毕业生就业意向调查的通知','ANNOUNCEMENT','<p>各位2024届毕业生：</p><p>为更好地了解大家的就业意向和需求，学校现开展就业意向调查...</p><p>截止日期：2024年9月30日</p>',1,'PUBLISHED',1,'2024-09-08 09:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(6,'简历撰写指南：让HR眼前一亮','GUIDANCE','<h2>简历核心要素</h2><p>1. 个人信息简洁明了</p><p>2. 教育经历倒序排列</p><p>3. 实习经历用STAR法则描述</p><p>4. 技能标签与岗位匹配</p><p>5. 避免错别字和格式混乱</p>',0,'PUBLISHED',1,'2024-09-10 14:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(7,'2024年秋季校园招聘会安排','ANNOUNCEMENT','<h2>招聘会时间表</h2><p>第一场：9月20日 计算机学院专场</p><p>第二场：9月25日 经管学院专场</p><p>第三场：10月10日 综合专场</p><p>地点：大学生活动中心</p>',0,'PUBLISHED',1,'2024-09-12 08:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(8,'国家鼓励高校毕业生到基层就业政策汇总','POLICY','<h2>基层就业政策</h2><p>1. 三支一扶计划</p><p>2. 西部计划</p><p>3. 特岗教师</p><p>4. 大学生村官</p><p>服务期满后考研加分、公务员定向招录等优惠...</p>',0,'PUBLISHED',1,'2024-09-15 10:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(9,'薪资谈判技巧：拿到满意Offer','GUIDANCE','<h2>谈薪策略</h2><p>1. 提前了解市场行情</p><p>2. 不要先报价，让对方先出</p><p>3. 给出合理区间而非固定数字</p><p>4. 关注总包而非月薪</p><p>5. 保持自信和礼貌</p>',0,'PUBLISHED',1,'2024-09-18 15:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(10,'关于2024届毕业生档案转递的通知','ANNOUNCEMENT','<p>各位毕业生：</p><p>毕业档案转递工作即将开始，请已签约同学及时填写档案接收信息...</p><p>未就业同学档案将转至生源地人才市场...</p>',0,'PUBLISHED',1,'2024-09-20 09:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(11,'互联网行业求职趋势分析报告','GUIDANCE','<h2>2024互联网求职趋势</h2><p>1. AI相关岗位需求增长200%</p><p>2. 大厂缩招但薪资上涨</p><p>3. 新能源和智能制造成新热点</p><p>4. 混合办公模式普及</p><p>5. 技术岗竞争最激烈</p>',0,'PUBLISHED',1,'2024-09-22 11:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35'),(12,'毕业生创业扶持政策详解','POLICY','<h2>创业扶持政策</h2><p>1. 创业担保贷款：最高30万元</p><p>2. 创业补贴：一次性5000元</p><p>3. 税收优惠：3年免征增值税</p><p>4. 场地支持：创业孵化基地免费入驻</p><p>5. 培训辅导：免费创业培训课程</p>',0,'PUBLISHED',1,'2024-09-25 14:00:00','2026-04-15 23:02:35','2026-04-15 23:02:35');
/*!40000 ALTER TABLE `article` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attachment`
--

DROP TABLE IF EXISTS `attachment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attachment` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `resume_id` bigint NOT NULL COMMENT '关联resume.id',
  `file_name` varchar(255) NOT NULL COMMENT '文件名',
  `file_url` varchar(255) NOT NULL COMMENT '文件URL',
  `file_size` bigint NOT NULL COMMENT '文件大小(字节)',
  `file_type` varchar(20) NOT NULL COMMENT '文件类型',
  `upload_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_resume_id` (`resume_id`),
  CONSTRAINT `attachment_ibfk_1` FOREIGN KEY (`resume_id`) REFERENCES `resume` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='简历附件表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attachment`
--

LOCK TABLES `attachment` WRITE;
/*!40000 ALTER TABLE `attachment` DISABLE KEYS */;
INSERT INTO `attachment` VALUES (1,3,'赵六_简历.pdf','/uploads/resumes/zhao6_resume.pdf',204800,'pdf','2026-04-15 22:59:52'),(2,4,'吴九_简历.pdf','/uploads/resumes/wu9_resume.pdf',180000,'pdf','2026-04-15 22:59:52'),(3,5,'郑十_简历.docx','/uploads/resumes/zheng10_resume.docx',256000,'docx','2026-04-15 22:59:52'),(4,6,'陈晓明_简历.pdf','/uploads/resumes/chenxm_resume.pdf',312000,'pdf','2026-04-15 22:59:52'),(5,7,'林小红_简历.pdf','/uploads/resumes/linxh_resume.pdf',198000,'pdf','2026-04-15 22:59:52'),(6,8,'黄大力_简历.pdf','/uploads/resumes/huangdl_resume.pdf',220000,'pdf','2026-04-15 22:59:52'),(7,9,'杨美玲_简历.docx','/uploads/resumes/yangml_resume.docx',275000,'docx','2026-04-15 22:59:52'),(8,10,'刘志远_简历.pdf','/uploads/resumes/liuzy_resume.pdf',195000,'pdf','2026-04-15 22:59:52'),(9,1,'张三_作品集.pdf','/uploads/resumes/zhang3_portfolio.pdf',512000,'pdf','2026-04-15 22:59:52'),(10,2,'李四_简历.pdf','/uploads/resumes/lisi_resume.pdf',230000,'pdf','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `attachment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company_info`
--

DROP TABLE IF EXISTS `company_info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_info` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '关联sys_user.id',
  `company_name` varchar(100) NOT NULL COMMENT '企业名称',
  `credit_code` varchar(30) NOT NULL COMMENT '统一社会信用代码',
  `industry` varchar(50) DEFAULT NULL COMMENT '行业',
  `scale` varchar(30) DEFAULT NULL COMMENT '规模',
  `company_type` varchar(30) DEFAULT NULL COMMENT '企业类型',
  `address` varchar(255) DEFAULT NULL COMMENT '地址',
  `website` varchar(255) DEFAULT NULL COMMENT '官网',
  `logo` varchar(255) DEFAULT NULL COMMENT 'Logo URL',
  `introduction` text COMMENT '企业简介',
  `history` text COMMENT '发展历程',
  `contact_name` varchar(50) NOT NULL COMMENT '联系人',
  `contact_phone` varchar(20) NOT NULL COMMENT '联系电话',
  `contact_email` varchar(100) NOT NULL COMMENT '联系邮箱',
  `business_license` varchar(255) NOT NULL COMMENT '营业执照URL',
  `audit_status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING' COMMENT '审核状态',
  `audit_remark` varchar(255) DEFAULT NULL COMMENT '审核备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `credit_code` (`credit_code`),
  KEY `idx_credit_code` (`credit_code`),
  KEY `idx_audit_status` (`audit_status`),
  CONSTRAINT `company_info_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='企业信息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company_info`
--

LOCK TABLES `company_info` WRITE;
/*!40000 ALTER TABLE `company_info` DISABLE KEYS */;
INSERT INTO `company_info` VALUES (1,5,'示例科技有限公司','91110000MA00AAAAAA','互联网','200-500人','民营企业',NULL,NULL,NULL,NULL,NULL,'李经理','13900139001','hr@example.com','/uploads/licenses/demo.pdf','APPROVED',NULL,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,6,'测试企业有限公司','91110000MA00BBBBBB','金融','50-200人','民营企业',NULL,NULL,NULL,NULL,NULL,'王经理','13900139002','hr@test.com','/uploads/licenses/demo2.pdf','PENDING',NULL,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(3,17,'华为技术有限公司','9144030071526726XG','通信/互联网','10000人以上','上市公司','深圳市龙岗区坂田华为基地','https://www.huawei.com',NULL,'全球领先的ICT基础设施和智能终端提供商','1987年成立，从代理交换机到全球科技巨头','张经理','0755-28780808','hr@huawei.com','/uploads/licenses/huawei.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(4,18,'阿里巴巴集团','91330100716105852F','互联网/电商','10000人以上','上市公司','杭州市余杭区文一西路969号','https://www.alibaba.com',NULL,'全球领先的电子商务和科技集团','1999年由马云创立于杭州','李经理','0571-85022088','hr@alibaba.com','/uploads/licenses/alibaba.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(5,19,'腾讯科技（深圳）有限公司','91440300708461136T','互联网','10000人以上','上市公司','深圳市南山区科技中一路腾讯大厦','https://www.tencent.com',NULL,'互联网增值服务提供商','1998年创立，社交和游戏领域全球领先','王经理','0755-86013388','hr@tencent.com','/uploads/licenses/tencent.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(6,20,'字节跳动有限公司','91110105MA01HKXL5K','互联网/科技','10000人以上','有限责任公司','北京市海淀区方恒时尚中心','https://www.bytedance.com',NULL,'全球领先的移动互联网科技公司','2012年创立，旗下有抖音、今日头条等','赵经理','010-58895500','hr@bytedance.com','/uploads/licenses/bytedance.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(7,21,'百度在线网络技术公司','911101087000003839','互联网/AI','5000-10000人','上市公司','北京市海淀区上地十街10号百度大厦','https://www.baidu.com',NULL,'全球最大的中文搜索引擎和AI平台','2000年创立，AI技术全球领先','钱经理','010-59928888','hr@baidu.com','/uploads/licenses/baidu.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(8,22,'京东集团股份有限公司','91110000600037341L','电商/物流','10000人以上','上市公司','北京市亦庄经济开发区科创十一街18号院','https://www.jd.com',NULL,'中国领先的技术驱动型电商和零售基础设施','1998年创立，自营电商领域领先','孙经理','010-89198888','hr@jd.com','/uploads/licenses/jd.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(9,23,'美团','91110105MA0XXXXXX1','互联网/本地生活','10000人以上','上市公司','北京市朝阳区望京东路6号','https://www.meituan.com',NULL,'中国领先的生活服务电子商务平台','2010年创立，覆盖餐饮外卖到店酒旅等','周经理','010-57386666','hr@meituan.com','/uploads/licenses/meituan.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(10,24,'小米科技有限责任公司','91110108551385082Q','科技/智能制造','5000-10000人','上市公司','北京市海淀区清河中街68号','https://www.mi.com',NULL,'全球领先的智能手机和IoT平台','2010年创立，手机销量全球前三','吴经理','010-60606666','hr@mi.com','/uploads/licenses/mi.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(11,25,'网易（杭州）网络有限公司','91330100704290059K','互联网/游戏','5000-10000人','上市公司','杭州市滨江区网商路599号','https://www.163.com',NULL,'中国领先的互联网技术公司','1997年创立，游戏和音乐领域领先','郑经理','0571-86686666','hr@163.com','/uploads/licenses/163.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(12,26,'比亚迪股份有限公司','91440300192317458F','新能源汽车','10000人以上','上市公司','深圳市坪山区比亚迪路3009号','https://www.byd.com',NULL,'全球新能源汽车领军企业','1995年创立，从电池到新能源车全球领先','陈经理','0755-89888888','hr@byd.com','/uploads/licenses/byd.pdf','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `company_info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `education_experience`
--

DROP TABLE IF EXISTS `education_experience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `education_experience` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `resume_id` bigint NOT NULL COMMENT '关联resume.id',
  `school` varchar(100) NOT NULL COMMENT '学校名称',
  `major` varchar(100) NOT NULL COMMENT '专业',
  `degree` varchar(30) NOT NULL COMMENT '学历',
  `start_date` date NOT NULL COMMENT '开始日期',
  `end_date` date NOT NULL COMMENT '结束日期',
  `description` text COMMENT '描述',
  PRIMARY KEY (`id`),
  KEY `idx_resume_id` (`resume_id`),
  CONSTRAINT `education_experience_ibfk_1` FOREIGN KEY (`resume_id`) REFERENCES `resume` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='教育经历表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `education_experience`
--

LOCK TABLES `education_experience` WRITE;
/*!40000 ALTER TABLE `education_experience` DISABLE KEYS */;
INSERT INTO `education_experience` VALUES (1,1,'XX大学','软件工程','本科','2020-09-01','2024-06-30','主修课程：数据结构、算法、数据库、软件工程等'),(2,2,'XX大学','软件工程','本科','2020-09-01','2024-06-30','主修课程：前端开发、UI设计、用户体验等'),(3,3,'本校','计算机科学与技术','本科','2020-09-01','2024-06-30','GPA 3.6/4.0，获校级一等奖学金两次'),(4,4,'本校','会计学','本科','2020-09-01','2024-06-30','GPA 3.4/4.0，获国家励志奖学金'),(5,5,'本校','金融学','本科','2020-09-01','2024-06-30','GPA 3.7/4.0，CFA一级通过'),(6,6,'本校','通信工程','本科','2020-09-01','2024-06-30','GPA 3.5/4.0，电子设计竞赛省级一等奖'),(7,7,'本校','电子信息工程','本科','2020-09-01','2024-06-30','GPA 3.3/4.0，参与校级科研项目'),(8,8,'本校','机械设计制造','本科','2020-09-01','2024-06-30','GPA 3.4/4.0，机械创新设计大赛获奖'),(9,9,'本校','车辆工程','本科','2020-09-01','2024-06-30','GPA 3.6/4.0，FSC方程式赛车队员'),(10,10,'本校','信息与计算科学','本科','2020-09-01','2024-06-30','GPA 3.8/4.0，数学建模国赛一等奖'),(11,3,'北京邮电大学','软件工程','硕士','2024-09-01','2027-06-30','保研至北邮继续深造'),(12,10,'清华大学','数据科学','硕士','2024-09-01','2027-06-30','考研至清华数据科学专业');
/*!40000 ALTER TABLE `education_experience` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employment_info`
--

DROP TABLE IF EXISTS `employment_info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employment_info` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL COMMENT '关联student_info.id',
  `employment_type` enum('SIGNED','FURTHER_STUDY','ABROAD','FLEXIBLE','STARTUP','NONE') NOT NULL COMMENT '就业类型',
  `company_name` varchar(100) DEFAULT NULL COMMENT '就业单位',
  `company_type` varchar(30) DEFAULT NULL COMMENT '单位性质',
  `position` varchar(100) DEFAULT NULL COMMENT '职位',
  `salary` varchar(50) DEFAULT NULL COMMENT '薪资',
  `city` varchar(50) DEFAULT NULL COMMENT '工作城市',
  `graduate_school` varchar(100) DEFAULT NULL COMMENT '升学学校',
  `country` varchar(50) DEFAULT NULL COMMENT '留学国家',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_id` (`student_id`),
  KEY `idx_employment_type` (`employment_type`),
  CONSTRAINT `employment_info_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `student_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='就业信息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employment_info`
--

LOCK TABLES `employment_info` WRITE;
/*!40000 ALTER TABLE `employment_info` DISABLE KEYS */;
INSERT INTO `employment_info` VALUES (11,3,'SIGNED','华为技术有限公司','上市公司','通信工程师','15K-25K','深圳',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(12,4,'SIGNED','腾讯科技','上市公司','Java开发工程师','18K-30K','深圳',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(13,5,'FURTHER_STUDY',NULL,NULL,NULL,NULL,NULL,'北京大学',NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(14,6,'SIGNED','比亚迪股份有限公司','上市公司','电池研发工程师','14K-22K','深圳',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(15,7,'SIGNED','大疆创新','民营企业','嵌入式工程师','12K-20K','深圳',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(16,8,'FLEXIBLE','自由职业',NULL,'日语翻译','8K-12K','上海',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(17,9,'ABROAD',NULL,NULL,NULL,NULL,NULL,NULL,'日本','2026-04-15 23:02:35','2026-04-15 23:02:35'),(18,10,'SIGNED','三一重工','上市公司','机械设计工程师','10K-18K','长沙',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(19,12,'SIGNED','美团','上市公司','产品经理','16K-28K','北京',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35'),(20,13,'STARTUP','自创科技公司','创业公司','技术合伙人','面议','杭州',NULL,NULL,'2026-04-15 23:02:35','2026-04-15 23:02:35');
/*!40000 ALTER TABLE `employment_info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employment_status_log`
--

DROP TABLE IF EXISTS `employment_status_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employment_status_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL COMMENT '关联student_info.id',
  `from_status` varchar(30) NOT NULL COMMENT '原状态',
  `to_status` varchar(30) NOT NULL COMMENT '新状态',
  `reason` text COMMENT '变更原因',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_student_id` (`student_id`),
  CONSTRAINT `employment_status_log_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `student_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='就业状态变更日志表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employment_status_log`
--

LOCK TABLES `employment_status_log` WRITE;
/*!40000 ALTER TABLE `employment_status_log` DISABLE KEYS */;
INSERT INTO `employment_status_log` VALUES (1,1,'UNEMPLOYED','APPLIED','投递了Java开发工程师职位','2026-04-15 23:02:35'),(2,2,'UNEMPLOYED','APPLIED','投递了前端开发工程师职位','2026-04-15 23:02:35'),(3,3,'UNEMPLOYED','APPLIED','投递了华为通信工程师职位','2026-04-15 23:02:35'),(4,3,'APPLIED','INTERVIEWING','华为发送面试邀请','2026-04-15 23:02:35'),(5,3,'INTERVIEWING','OFFERED','华为面试通过，发放Offer','2026-04-15 23:02:35'),(6,3,'OFFERED','SIGNED','已签约华为技术有限公司','2026-04-15 23:02:35'),(7,4,'UNEMPLOYED','APPLIED','投递了腾讯Java开发职位','2026-04-15 23:02:35'),(8,4,'APPLIED','INTERVIEWING','腾讯发送面试邀请','2026-04-15 23:02:35'),(9,4,'INTERVIEWING','SIGNED','直接签约腾讯科技','2026-04-15 23:02:35'),(10,5,'UNEMPLOYED','APPLIED','申请保研','2026-04-15 23:02:35'),(11,5,'APPLIED','OFFERED','获得北大保研Offer','2026-04-15 23:02:35'),(12,9,'UNEMPLOYED','ABROAD','申请日本留学成功','2026-04-15 23:02:35');
/*!40000 ALTER TABLE `employment_status_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `interview`
--

DROP TABLE IF EXISTS `interview`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `interview` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `application_id` bigint NOT NULL COMMENT '关联application.id',
  `interview_time` datetime NOT NULL COMMENT '面试时间',
  `interview_type` enum('ONSITE','PHONE','VIDEO') NOT NULL COMMENT '面试类型',
  `interview_address` varchar(255) DEFAULT NULL COMMENT '面试地址',
  `contact_person` varchar(50) DEFAULT NULL COMMENT '联系人',
  `contact_phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `remark` text COMMENT '备注',
  `student_confirm` enum('PENDING','ACCEPTED','DECLINED') DEFAULT 'PENDING' COMMENT '学生确认',
  `result` enum('PENDING','PASSED','FAILED') DEFAULT 'PENDING' COMMENT '面试结果',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_application_id` (`application_id`),
  CONSTRAINT `interview_ibfk_1` FOREIGN KEY (`application_id`) REFERENCES `application` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='面试表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `interview`
--

LOCK TABLES `interview` WRITE;
/*!40000 ALTER TABLE `interview` DISABLE KEYS */;
INSERT INTO `interview` VALUES (1,2,'2024-10-10 10:00:00','VIDEO','腾讯会议 ID: 888-666-999','李经理','0755-86013388','请准备自我介绍和项目介绍','ACCEPTED','PASSED','2026-04-15 22:59:52'),(2,6,'2024-10-12 14:00:00','ONSITE','深圳市坪山区比亚迪路3009号3楼','陈经理','0755-89888888','请携带身份证和学历证明','ACCEPTED','PASSED','2026-04-15 22:59:52'),(3,8,'2024-10-15 09:30:00','PHONE','电话面试','王经理','0755-28780808','主要考察技术基础','ACCEPTED','PENDING','2026-04-15 22:59:52'),(4,11,'2024-10-16 14:00:00','VIDEO','飞书会议','张经理','0755-28780808','请准备算法题','ACCEPTED','FAILED','2026-04-15 22:59:52'),(5,12,'2024-10-18 10:00:00','ONSITE','杭州市余杭区阿里巴巴西溪园区','赵经理','0571-85022088','请着正装参加面试','PENDING','PENDING','2026-04-15 22:59:52'),(6,3,'2024-10-20 15:00:00','VIDEO','Zoom会议','钱经理','010-59928888','面试内容为NLP相关技术问题','PENDING','PENDING','2026-04-15 22:59:52'),(7,5,'2024-10-22 10:00:00','ONSITE','北京市亦庄京东总部A座','孙经理','010-89198888','管培生群面，请准时到场','ACCEPTED','PASSED','2026-04-15 22:59:52'),(8,9,'2024-10-25 14:00:00','PHONE','电话面试','周经理','010-57386666','产品思维和逻辑分析面试','ACCEPTED','FAILED','2026-04-15 22:59:52'),(9,10,'2024-10-28 09:00:00','VIDEO','腾讯会议 ID: 123-456-789','吴经理','010-60606666','嵌入式开发技术面试','PENDING','PENDING','2026-04-15 22:59:52'),(10,7,'2024-10-30 11:00:00','ONSITE','杭州市滨江区网商路599号','郑经理','0571-86686666','游戏服务端开发面试，可试玩','DECLINED','PENDING','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `interview` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `message`
--

DROP TABLE IF EXISTS `message`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `message` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `receiver_id` bigint NOT NULL COMMENT '接收者用户ID',
  `sender_id` bigint DEFAULT NULL COMMENT '发送者用户ID',
  `sender_name` varchar(50) DEFAULT NULL COMMENT '发送者名称',
  `type` enum('INTERVIEW','OFFER','SYSTEM') NOT NULL COMMENT '消息类型',
  `title` varchar(255) NOT NULL COMMENT '标题',
  `content` text NOT NULL COMMENT '内容',
  `related_id` bigint DEFAULT NULL COMMENT '关联ID',
  `is_read` tinyint(1) DEFAULT '0' COMMENT '是否已读',
  `send_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_receiver_id` (`receiver_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_send_time` (`send_time`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message`
--

LOCK TABLES `message` WRITE;
/*!40000 ALTER TABLE `message` DISABLE KEYS */;
INSERT INTO `message` VALUES (1,2,5,'示例科技有限公司','SYSTEM','简历已通过筛选','您投递的Java开发工程师职位简历已通过筛选，请等待面试通知。',1,0,'2026-04-15 22:36:33'),(2,7,5,'示例科技有限公司','INTERVIEW','面试邀请：Java开发工程师','您好，我们对您的简历很感兴趣，诚邀您参加面试，时间：10月10日上午10点',2,1,'2024-10-05 09:00:00'),(3,8,17,'华为技术有限公司','INTERVIEW','面试邀请：通信协议实习生','您好，华为诚邀您参加通信工程师岗位面试，请确认时间',8,1,'2024-10-06 10:00:00'),(4,9,10,'比亚迪股份有限公司','OFFER','录用通知：新能源电池研发工程师','恭喜您通过面试，比亚迪正式向您发放录用Offer，请于一周内回复',6,1,'2024-10-08 14:00:00'),(5,10,19,'腾讯科技','INTERVIEW','面试邀请：嵌入式开发','腾讯诚邀您参加嵌入式开发岗位面试，面试方式：视频面试',10,0,'2024-10-09 11:00:00'),(6,11,22,'京东集团','INTERVIEW','面试邀请：物流运营管培生','京东诚邀您参加管培生群面，请准时到场',5,1,'2024-10-10 09:00:00'),(7,12,23,'美团','INTERVIEW','面试邀请：产品经理','美团诚邀您参加产品经理面试，请准备产品案例分析',9,0,'2024-10-11 15:00:00'),(8,13,18,'阿里巴巴集团','INTERVIEW','面试邀请：数据分析师','阿里巴巴诚邀您参加数据分析岗位面试',12,0,'2024-10-12 10:00:00'),(9,2,5,'示例科技有限公司','SYSTEM','简历筛选通过','您投递的Java开发工程师职位简历已通过筛选',1,1,'2024-09-28 16:00:00'),(10,3,5,'示例科技有限公司','SYSTEM','简历筛选未通过','很遗憾，您投递的前端开发工程师职位简历未通过筛选，继续加油',4,1,'2024-09-29 10:00:00'),(11,7,1,'系统管理员','SYSTEM','账号审核通过','您的学生账号已通过审核，可以正常使用系统功能',NULL,1,'2024-09-01 08:00:00'),(12,8,1,'系统管理员','SYSTEM','就业状态更新提醒','您的就业状态已更新为\"面试中\"，请及时更新就业信息',NULL,0,'2024-10-01 09:00:00'),(13,9,1,'系统管理员','SYSTEM','就业信息填报提醒','您已签约就业，请尽快填报就业去向信息',NULL,0,'2024-10-05 08:00:00');
/*!40000 ALTER TABLE `message` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `position`
--

DROP TABLE IF EXISTS `position`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `position` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `company_id` bigint NOT NULL COMMENT '关联company_info.id',
  `position_name` varchar(100) NOT NULL COMMENT '职位名称',
  `industry` varchar(50) DEFAULT NULL COMMENT '行业',
  `job_type` enum('FULLTIME','INTERN','ANY') NOT NULL COMMENT '职位类型',
  `salary_min` int DEFAULT NULL COMMENT '薪资下限',
  `salary_max` int DEFAULT NULL COMMENT '薪资上限',
  `city` varchar(50) NOT NULL COMMENT '工作城市',
  `address` varchar(255) DEFAULT NULL COMMENT '详细地址',
  `education` varchar(30) DEFAULT NULL COMMENT '学历要求',
  `experience_req` varchar(50) DEFAULT NULL COMMENT '经验要求',
  `recruit_num` int DEFAULT '1' COMMENT '招聘人数',
  `description` text COMMENT '职位描述',
  `requirement` text COMMENT '任职要求',
  `benefits` varchar(500) DEFAULT NULL COMMENT '福利待遇',
  `deadline` date DEFAULT NULL COMMENT '截止日期',
  `status` enum('DRAFT','PENDING','APPROVED','REJECTED','OFFLINE','EXPIRED') DEFAULT 'PENDING' COMMENT '状态',
  `audit_remark` varchar(255) DEFAULT NULL COMMENT '审核备注',
  `apply_count` int DEFAULT '0' COMMENT '投递数',
  `publish_time` datetime DEFAULT NULL COMMENT '发布时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_company_id` (`company_id`),
  KEY `idx_status` (`status`),
  KEY `idx_city` (`city`),
  KEY `idx_job_type` (`job_type`),
  KEY `idx_publish_time` (`publish_time`),
  CONSTRAINT `position_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `company_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='职位表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `position`
--

LOCK TABLES `position` WRITE;
/*!40000 ALTER TABLE `position` DISABLE KEYS */;
INSERT INTO `position` VALUES (1,1,'Java开发工程师','互联网','FULLTIME',8000,15000,'北京','朝阳区xxx大厦','本科','不限',5,'<p>负责公司核心业务系统开发</p>','<p>1. 熟悉Java开发<br>2. 了解Spring Boot框架<br>3. 有良好的编程习惯</p>','五险一金,带薪年假,弹性工作','2024-06-30','APPROVED',NULL,0,'2026-04-15 22:36:33','2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,1,'前端开发工程师','互联网','FULLTIME',7000,12000,'北京','朝阳区xxx大厦','本科','不限',3,'<p>负责公司前端页面开发</p>','<p>1. 熟悉Vue.js或React<br>2. 有实际项目经验优先</p>','五险一金,带薪年假','2024-06-30','APPROVED',NULL,0,'2026-04-15 22:36:33','2026-04-15 22:36:33','2026-04-15 22:36:33'),(3,2,'Java高级开发工程师','互联网','FULLTIME',15000,30000,'深圳','南山区科技园','本科','3年以上',5,'负责核心业务系统后端开发，参与系统架构设计和技术方案评审','3年以上Java开发经验，熟悉Spring Cloud微服务架构，有高并发系统设计经验','五险一金、股票期权、免费三餐','2025-06-30','APPROVED',NULL,0,'2024-09-01 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(4,3,'前端开发工程师','互联网','FULLTIME',12000,25000,'深圳','南山区腾讯大厦','本科','1年以上',3,'负责Web前端开发，优化用户体验和页面性能','熟练Vue3/React，熟悉TypeScript，有大型项目经验优先','五险一金、年度体检、弹性工作','2025-06-30','APPROVED',NULL,0,'2024-09-05 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(5,4,'推荐算法工程师','互联网','FULLTIME',20000,40000,'北京','海淀区方恒时尚中心','硕士','2年以上',3,'负责推荐系统算法研发，优化推荐效果和用户体验','硕士及以上学历，熟悉机器学习和深度学习，有推荐系统经验','六险一金、免费三餐、租房补贴','2025-06-30','APPROVED',NULL,0,'2024-09-10 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(6,5,'AI研发工程师','互联网','FULLTIME',25000,50000,'北京','海淀区百度大厦','硕士','3年以上',5,'负责大模型训练和推理优化，推动AI技术落地应用','熟悉NLP/CV领域，有深度学习框架使用经验，发表过顶会论文优先','六险一金、股票期权、弹性工作','2025-06-30','APPROVED',NULL,0,'2024-09-08 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(7,6,'物流运营管培生','电商/物流','FULLTIME',8000,15000,'北京','亦庄京东总部','本科','不限',10,'轮岗学习仓储、配送、客服等物流全链路运营，培养管理能力','本科及以上学历，专业不限，有较强的学习能力和抗压能力','五险一金、员工折扣、晋升通道','2025-06-30','APPROVED',NULL,0,'2024-09-12 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(8,7,'产品经理','互联网','FULLTIME',15000,30000,'北京','朝阳区望京东路','本科','2年以上',3,'负责本地生活服务产品规划，推动产品迭代和用户增长','2年以上产品经验，熟悉用户增长方法论，有O2O产品经验优先','五险一金、年度体检、弹性工作','2025-06-30','APPROVED',NULL,0,'2024-09-15 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(9,8,'IoT嵌入式开发工程师','科技','FULLTIME',12000,25000,'北京','海淀区清河中街','本科','2年以上',4,'负责小米IoT设备嵌入式软件开发，优化设备互联互通体验','熟悉RTOS和嵌入式Linux，有BLE/WiFi开发经验','五险一金、员工内购、弹性工作','2025-06-30','APPROVED',NULL,0,'2024-09-18 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(10,9,'游戏服务端开发','互联网','FULLTIME',15000,35000,'杭州','滨江区网商路','本科','2年以上',3,'负责游戏服务端架构设计和开发，保障服务器稳定运行','2年以上游戏服务端开发经验，熟悉C++/Go，有高并发经验','六险一金、游戏福利、年度旅游','2025-06-30','APPROVED',NULL,0,'2024-09-20 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(11,10,'新能源电池研发工程师','新能源','FULLTIME',12000,28000,'深圳','坪山区比亚迪路','硕士','1年以上',5,'负责动力电池材料研发和性能测试，推动电池技术突破','材料/化学相关专业硕士，熟悉锂电池体系，有研发经验优先','五险一金、员工购车优惠、住房补贴','2025-06-30','APPROVED',NULL,0,'2024-09-22 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(12,2,'数据分析师','互联网','FULLTIME',12000,22000,'杭州','余杭区阿里巴巴西溪园区','本科','1年以上',4,'负责业务数据分析和可视化，为运营决策提供数据支撑','熟练Python/SQL，熟悉数据可视化工具，有互联网数据分析经验','五险一金、股票期权、年度体检','2025-06-30','APPROVED',NULL,0,'2024-09-25 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(13,3,'游戏运营实习生','互联网','INTERN',4000,6000,'深圳','南山区腾讯大厦','本科','不限',2,'协助游戏运营团队进行活动策划和数据分析','热爱游戏，有数据分析基础，每周可实习4天以上','实习补贴、转正机会、免费午餐','2025-03-31','APPROVED',NULL,0,'2024-10-01 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52'),(14,5,'大模型测试工程师','互联网','FULLTIME',15000,28000,'北京','海淀区百度大厦','本科','1年以上',3,'负责大语言模型的质量评测和效果对比，编写测试用例','熟悉NLP基础，有软件测试经验，了解大模型评测方法','六险一金、弹性工作、技术培训','2025-06-30','APPROVED',NULL,0,'2024-10-05 10:00:00','2026-04-15 22:59:52','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `position` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resume`
--

DROP TABLE IF EXISTS `resume`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resume` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL COMMENT '关联student_info.id',
  `expected_position` varchar(100) DEFAULT NULL COMMENT '期望职位',
  `expected_cities` text COMMENT '期望城市(JSON数组)',
  `expected_industries` text COMMENT '期望行业(JSON数组)',
  `expected_salary_min` int DEFAULT NULL COMMENT '期望薪资下限',
  `expected_salary_max` int DEFAULT NULL COMMENT '期望薪资上限',
  `job_type` enum('FULLTIME','INTERN','ANY') DEFAULT NULL COMMENT '求职类型',
  `self_evaluation` text COMMENT '自我评价',
  `completeness` int DEFAULT '0' COMMENT '完整度百分比',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_id` (`student_id`),
  CONSTRAINT `resume_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `student_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='简历表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resume`
--

LOCK TABLES `resume` WRITE;
/*!40000 ALTER TABLE `resume` DISABLE KEYS */;
INSERT INTO `resume` VALUES (1,1,'Java开发工程师','[\"北京\",\"上海\",\"深圳\"]','[\"互联网\",\"金融\"]',8000,15000,'FULLTIME','熟悉Java开发，掌握Spring Boot框架，有良好的编程习惯。',80,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,2,'前端开发工程师','[\"北京\",\"杭州\"]','[\"互联网\"]',7000,12000,'FULLTIME','熟悉Vue.js、React等前端框架，有实际项目经验。',75,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(3,4,'Java后端开发','[\"深圳\",\"广州\"]','[\"互联网\",\"通信\"]',8000,15000,'FULLTIME','扎实的Java基础，熟悉Spring Boot和微服务架构',85,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(4,5,'产品经理','[\"杭州\",\"上海\"]','[\"互联网\",\"电商\"]',10000,18000,'FULLTIME','具有出色的需求分析和产品设计能力，熟悉Axure和Figma',90,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(5,6,'日语翻译','[\"上海\",\"大连\"]','[\"翻译\",\"外贸\"]',7000,12000,'FULLTIME','日语N1证书，口语流利，有翻译实习经验',70,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(6,7,'财务会计','[\"北京\",\"上海\"]','[\"金融\",\"会计\"]',6000,10000,'FULLTIME','持有初级会计证书，熟练使用用友和金蝶财务软件',75,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(7,8,'金融分析师','[\"上海\",\"深圳\"]','[\"金融\",\"投资\"]',12000,20000,'FULLTIME','CFA一级通过，擅长数据分析和金融建模',80,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(8,9,'通信工程师','[\"深圳\",\"北京\"]','[\"通信\",\"电子\"]',9000,16000,'FULLTIME','熟悉5G通信协议和嵌入式开发，有项目经验',85,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(9,10,'硬件工程师','[\"深圳\",\"广州\"]','[\"电子\",\"制造\"]',8000,14000,'FULLTIME','熟悉PCB设计和FPGA开发，动手能力强',70,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(10,11,'机械设计工程师','[\"上海\",\"苏州\"]','[\"制造\",\"汽车\"]',8000,13000,'FULLTIME','熟练使用SolidWorks和AutoCAD，有机械设计竞赛获奖经历',80,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(11,12,'汽车研发工程师','[\"长春\",\"上海\"]','[\"汽车\",\"制造\"]',9000,15000,'FULLTIME','了解新能源汽车技术，有BMS电池管理系统开发经验',75,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(12,13,'数据分析师','[\"北京\",\"杭州\"]','[\"互联网\",\"金融\"]',10000,18000,'FULLTIME','精通Python和SQL，熟悉机器学习算法，有数据建模经验',90,'2026-04-15 22:59:52','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `resume` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skill`
--

DROP TABLE IF EXISTS `skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skill` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `resume_id` bigint NOT NULL COMMENT '关联resume.id',
  `skill_name` varchar(100) NOT NULL COMMENT '技能名称',
  `proficiency` varchar(30) NOT NULL COMMENT '熟练度',
  PRIMARY KEY (`id`),
  KEY `idx_resume_id` (`resume_id`),
  CONSTRAINT `skill_ibfk_1` FOREIGN KEY (`resume_id`) REFERENCES `resume` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='技能表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skill`
--

LOCK TABLES `skill` WRITE;
/*!40000 ALTER TABLE `skill` DISABLE KEYS */;
INSERT INTO `skill` VALUES (1,1,'Java','熟练'),(2,1,'Spring Boot','熟练'),(3,1,'MySQL','熟练'),(4,1,'Git','掌握'),(5,2,'Vue.js','熟练'),(6,2,'JavaScript','熟练'),(7,2,'HTML/CSS','精通'),(8,2,'Element UI','熟练'),(9,3,'Java','精通'),(10,3,'Spring Boot','熟练'),(11,3,'MySQL','熟练'),(12,4,'会计准则','精通'),(13,4,'Excel','精通'),(14,5,'金融建模','熟练'),(15,5,'Python','熟练'),(16,6,'5G协议','熟练'),(17,6,'C/C++','熟练'),(18,7,'Verilog','熟练'),(19,7,'PCB设计','掌握'),(20,8,'SolidWorks','精通'),(21,8,'AutoCAD','熟练'),(22,9,'MATLAB','熟练'),(23,9,'Simulink','掌握'),(24,10,'Python','精通'),(25,10,'机器学习','熟练'),(26,10,'SQL','精通'),(27,3,'Docker','掌握'),(28,10,'Tableau','熟练');
/*!40000 ALTER TABLE `skill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_info`
--

DROP TABLE IF EXISTS `student_info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_info` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '关联sys_user.id',
  `real_name` varchar(50) NOT NULL COMMENT '真实姓名',
  `student_id` varchar(30) NOT NULL COMMENT '学号',
  `college` varchar(100) NOT NULL COMMENT '学院',
  `major` varchar(100) NOT NULL COMMENT '专业',
  `class_name` varchar(50) NOT NULL COMMENT '班级',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `email` varchar(100) NOT NULL COMMENT '邮箱',
  `gender` enum('MALE','FEMALE') DEFAULT NULL COMMENT '性别',
  `birthday` date DEFAULT NULL COMMENT '出生日期',
  `political_status` varchar(30) DEFAULT NULL COMMENT '政治面貌',
  `graduation_year` int NOT NULL COMMENT '毕业年份',
  `employment_status` enum('UNEMPLOYED','APPLIED','INTERVIEWING','OFFERED','SIGNED','EMPLOYED') DEFAULT 'UNEMPLOYED' COMMENT '就业状态',
  `audit_status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING' COMMENT '审核状态',
  `audit_remark` varchar(255) DEFAULT NULL COMMENT '审核备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `student_id` (`student_id`),
  KEY `idx_student_id` (`student_id`),
  KEY `idx_college_major` (`college`,`major`),
  KEY `idx_graduation_year` (`graduation_year`),
  KEY `idx_employment_status` (`employment_status`),
  CONSTRAINT `student_info_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='学生信息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_info`
--

LOCK TABLES `student_info` WRITE;
/*!40000 ALTER TABLE `student_info` DISABLE KEYS */;
INSERT INTO `student_info` VALUES (1,2,'张三','202001010001','计算机学院','软件工程','软工2001','13800138001','zhangsan@example.com','MALE',NULL,NULL,2024,'UNEMPLOYED','APPROVED',NULL,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(2,3,'李四','202001010002','计算机学院','软件工程','软工2001','13800138002','lisi@example.com','FEMALE',NULL,NULL,2024,'APPLIED','APPROVED',NULL,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(3,4,'王五','202001020001','外国语学院','英语','英语2001','13800138003','wangwu@example.com','MALE',NULL,NULL,2024,'UNEMPLOYED','PENDING',NULL,'2026-04-15 22:36:33','2026-04-15 22:36:33'),(4,7,'赵六','202001010003','计算机学院','计算机科学与技术','计科2001','13800000004','zhao6@stu.edu.cn','MALE','2001-03-15','共青团员',2024,'INTERVIEWING','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(5,8,'孙七','202001010004','计算机学院','网络工程','网工2001','13800000005','sun7@stu.edu.cn','FEMALE','2001-07-22','中共党员',2024,'OFFERED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(6,9,'周八','202001020002','外国语学院','日语','日语2001','13800000006','zhou8@stu.edu.cn','MALE','2001-11-08','共青团员',2024,'SIGNED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(7,10,'吴九','202002010001','经济管理学院','会计学','会计2001','13800000007','wu9@stu.edu.cn','FEMALE','2002-01-30','共青团员',2024,'EMPLOYED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(8,11,'郑十','202002010002','经济管理学院','金融学','金融2001','13800000008','zheng10@stu.edu.cn','MALE','2001-09-12','群众',2024,'APPLIED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(9,12,'陈晓明','202003010001','电子信息学院','通信工程','通信2001','13800000009','chenxm@stu.edu.cn','MALE','2001-05-20','共青团员',2024,'INTERVIEWING','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(10,13,'林小红','202003010002','电子信息学院','电子信息工程','电信2001','13800000010','linxh@stu.edu.cn','FEMALE','2002-04-18','中共党员',2024,'UNEMPLOYED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(11,14,'黄大力','202004010001','机械工程学院','机械设计制造','机设2001','13800000011','huangdl@stu.edu.cn','MALE','2001-12-05','共青团员',2024,'APPLIED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(12,15,'杨美玲','202004010002','机械工程学院','车辆工程','车辆2001','13800000012','yangml@stu.edu.cn','FEMALE','2002-02-14','共青团员',2024,'OFFERED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52'),(13,16,'刘志远','202005010001','数学学院','信息与计算科学','信计2001','13800000013','liuzy@stu.edu.cn','MALE','2001-08-25','群众',2024,'SIGNED','APPROVED',NULL,'2026-04-15 22:59:52','2026-04-15 22:59:52');
/*!40000 ALTER TABLE `student_info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sys_user`
--

DROP TABLE IF EXISTS `sys_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(255) NOT NULL COMMENT '密码(BCrypt)',
  `role` enum('STUDENT','COMPANY','ADMIN') NOT NULL COMMENT '角色',
  `status` enum('PENDING','ACTIVE','DISABLED') NOT NULL DEFAULT 'PENDING' COMMENT '状态',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `login_fail_count` int DEFAULT '0' COMMENT '登录失败次数',
  `lock_time` datetime DEFAULT NULL COMMENT '锁定时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `idx_username` (`username`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='系统用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sys_user`
--

LOCK TABLES `sys_user` WRITE;
/*!40000 ALTER TABLE `sys_user` DISABLE KEYS */;
INSERT INTO `sys_user` VALUES (1,'admin','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','ADMIN','ACTIVE',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(2,'student001','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(3,'student002','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(4,'student003','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','PENDING',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(5,'company001','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(6,'company002','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','PENDING',NULL,0,NULL,'2026-04-15 22:36:33','2026-04-22 20:29:19'),(7,'student004','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(8,'student005','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(9,'student006','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(10,'student007','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(11,'student008','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(12,'student009','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(13,'student010','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(14,'student011','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(15,'student012','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(16,'student013','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','STUDENT','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(17,'company003','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(18,'company004','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(19,'company005','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(20,'company006','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(21,'company007','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(22,'company008','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(23,'company009','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(24,'company010','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(25,'company011','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19'),(26,'company012','$2a$10$li/arBqmKbApgUTmZkRs6uIBvA7NNEFosPAjuV55pR0tkxVh.pmJO','COMPANY','ACTIVE',NULL,0,NULL,'2026-04-15 22:59:52','2026-04-22 20:29:19');
/*!40000 ALTER TABLE `sys_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `warning_config`
--

DROP TABLE IF EXISTS `warning_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `warning_config` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `warning_threshold` decimal(5,2) NOT NULL DEFAULT '70.00' COMMENT '预警阈值',
  `critical_threshold` decimal(5,2) NOT NULL DEFAULT '50.00' COMMENT '严重预警阈值',
  `graduation_year` int NOT NULL COMMENT '毕业年份',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `graduation_year` (`graduation_year`),
  KEY `idx_graduation_year` (`graduation_year`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预警配置表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warning_config`
--

LOCK TABLES `warning_config` WRITE;
/*!40000 ALTER TABLE `warning_config` DISABLE KEYS */;
INSERT INTO `warning_config` VALUES (1,70.00,50.00,2024,'2026-04-15 22:36:33'),(2,70.00,50.00,2025,'2026-04-15 22:36:33'),(3,70.00,50.00,2026,'2026-04-15 22:52:56');
/*!40000 ALTER TABLE `warning_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `warning_record`
--

DROP TABLE IF EXISTS `warning_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `warning_record` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dimension` enum('COLLEGE','MAJOR','CLASS') NOT NULL COMMENT '预警维度',
  `dimension_value` varchar(100) NOT NULL COMMENT '维度值',
  `graduation_year` int NOT NULL COMMENT '毕业年份',
  `employment_rate` decimal(5,2) NOT NULL COMMENT '就业率',
  `total_count` int NOT NULL COMMENT '总人数',
  `employed_count` int NOT NULL COMMENT '已就业人数',
  `warning_level` enum('WARNING','CRITICAL') NOT NULL COMMENT '预警级别',
  `is_resolved` tinyint(1) DEFAULT '0' COMMENT '是否已解除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_graduation_year` (`graduation_year`),
  KEY `idx_dimension` (`dimension`,`dimension_value`),
  KEY `idx_is_resolved` (`is_resolved`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预警记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `warning_record`
--

LOCK TABLES `warning_record` WRITE;
/*!40000 ALTER TABLE `warning_record` DISABLE KEYS */;
INSERT INTO `warning_record` VALUES (1,'COLLEGE','外国语学院',2024,55.00,120,66,'CRITICAL',0,'2026-04-15 23:04:13'),(2,'MAJOR','日语',2024,48.00,50,24,'CRITICAL',0,'2026-04-15 23:04:13'),(3,'CLASS','日语2001',2024,40.00,30,12,'CRITICAL',0,'2026-04-15 23:04:13'),(4,'COLLEGE','机械工程学院',2024,62.00,150,93,'WARNING',0,'2026-04-15 23:04:13'),(5,'MAJOR','车辆工程',2024,58.00,45,26,'WARNING',0,'2026-04-15 23:04:13'),(6,'CLASS','车辆2001',2024,55.00,32,18,'WARNING',0,'2026-04-15 23:04:13'),(7,'COLLEGE','数学学院',2024,68.00,80,54,'WARNING',1,'2026-04-15 23:04:13'),(8,'MAJOR','信息与计算科学',2024,65.00,40,26,'WARNING',1,'2026-04-15 23:04:13'),(9,'COLLEGE','计算机学院',2024,85.00,200,170,'WARNING',0,'2026-04-15 23:04:13'),(10,'MAJOR','软件工程',2024,88.00,100,88,'WARNING',0,'2026-04-15 23:04:13');
/*!40000 ALTER TABLE `warning_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `work_experience`
--

DROP TABLE IF EXISTS `work_experience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `work_experience` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `resume_id` bigint NOT NULL COMMENT '关联resume.id',
  `company` varchar(100) NOT NULL COMMENT '公司名称',
  `position` varchar(100) NOT NULL COMMENT '职位',
  `start_date` date NOT NULL COMMENT '开始日期',
  `end_date` date NOT NULL COMMENT '结束日期',
  `description` text COMMENT '工作描述',
  PRIMARY KEY (`id`),
  KEY `idx_resume_id` (`resume_id`),
  CONSTRAINT `work_experience_ibfk_1` FOREIGN KEY (`resume_id`) REFERENCES `resume` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='工作经历表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `work_experience`
--

LOCK TABLES `work_experience` WRITE;
/*!40000 ALTER TABLE `work_experience` DISABLE KEYS */;
INSERT INTO `work_experience` VALUES (1,1,'ABC科技公司','Java实习生','2023-07-01','2023-09-30','参与公司内部管理系统开发，负责后端接口开发'),(2,2,'XYZ互联网公司','前端实习生','2023-06-01','2023-08-31','参与电商平台前端页面开发，使用Vue.js框架'),(3,3,'腾讯科技','Java开发实习生','2023-07-01','2023-09-30','参与微信支付后端模块开发，使用Spring Cloud微服务架构'),(4,4,'普华永道','审计实习生','2023-06-01','2023-08-31','参与上市公司年度审计工作，熟悉审计流程'),(5,5,'中信证券','研究助理实习生','2023-07-01','2023-09-30','协助行业研究报告撰写，进行数据收集和分析'),(6,6,'华为技术','通信协议实习生','2023-07-01','2023-10-31','参与5G基站协议栈测试和优化工作'),(7,7,'大疆创新','嵌入式开发实习生','2023-08-01','2023-10-31','参与无人机飞控系统嵌入式开发'),(8,8,'三一重工','机械设计实习生','2023-07-01','2023-09-30','参与挖掘机液压系统设计和仿真'),(9,9,'比亚迪','新能源研发实习生','2023-07-01','2023-10-31','参与BMS电池管理系统测试开发'),(10,10,'字节跳动','数据分析实习生','2023-06-01','2023-09-30','负责抖音用户行为数据分析，使用Python和SQL'),(11,3,'美团','后端开发实习生','2022-07-01','2022-09-30','参与外卖订单系统开发，熟悉高并发场景'),(12,5,'招商银行','金融科技实习生','2022-07-01','2022-08-31','参与手机银行App功能优化'),(13,6,'中国移动','网络优化实习生','2022-07-01','2022-08-31','参与4G/5G网络信号优化和测试'),(14,10,'阿里巴巴','算法实习生','2022-06-01','2022-09-30','参与推荐系统算法优化，提升点击率5%');
/*!40000 ALTER TABLE `work_experience` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'employment_tracking'
--

--
-- Dumping routines for database 'employment_tracking'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-24  1:08:44
