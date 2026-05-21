-- MySQL dump 10.13  Distrib 5.7.31, for Linux (x86_64)
--
-- Host: localhost    Database: springbooti1d5kyku
-- ------------------------------------------------------
-- Server version	5.7.31

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `springbooti1d5kyku`
--

/*!40000 DROP DATABASE IF EXISTS `springbooti1d5kyku`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `springbooti1d5kyku` /*!40100 DEFAULT CHARACTER SET utf8mb4 */;

USE `springbooti1d5kyku`;

--
-- Table structure for table `config`
--

DROP TABLE IF EXISTS `config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `config` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(100) NOT NULL COMMENT '配置参数名称',
  `value` varchar(200) DEFAULT NULL COMMENT '配置参数值',
  `url` varchar(500) DEFAULT NULL COMMENT 'url',
  `type` int(11) DEFAULT NULL COMMENT '参数类型',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8 COMMENT='配置文件';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `config`
--

LOCK TABLES `config` WRITE;
/*!40000 ALTER TABLE `config` DISABLE KEYS */;
INSERT INTO `config` VALUES (1,'picture1','upload/picture1.jpg',NULL,1),(2,'picture2','upload/picture2.jpg',NULL,1),(3,'picture3','upload/picture3.jpg',NULL,1),(10,'gaode','{\"key\":\"7a7b5d185ffd9ca30f582ff9349716ea\",\"code\":\"8848c1c64023c00cf192ce109b97243c\"}',NULL,2),(11,'baidu','{\"appId\":\"49214550\",\"apiKey\":\"7Otjpv2kn0ljQk45qXOXh5MO\",\"secretKey\":\"BMfbXRbTIVaB4C3SbRTtGqDv1wHDvyXS\"}',NULL,2),(21,'bLoginBackgroundImg','',NULL,3),(22,'bRegisterBackgroundImg','',NULL,3),(23,'bIndexBackgroundImg','',NULL,3),(24,'bTopLogo','',NULL,3),(25,'bHomeLogo','',NULL,3),(26,'fLoginBackgroundImg','',NULL,3),(27,'fRegisterBackgroudImg','',NULL,3),(28,'fTopLogo','',NULL,3);
/*!40000 ALTER TABLE `config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `discussjifenlipin`
--

DROP TABLE IF EXISTS `discussjifenlipin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `discussjifenlipin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `refid` bigint(20) NOT NULL COMMENT '关联表id',
  `userid` bigint(20) NOT NULL COMMENT '用户id',
  `avatarurl` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `nickname` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '评论内容',
  `reply` longtext COLLATE utf8mb4_unicode_ci COMMENT '回复内容',
  `thumbsupnum` int(11) DEFAULT '0' COMMENT '赞',
  `crazilynum` int(11) DEFAULT '0' COMMENT '踩',
  `istop` int(11) DEFAULT '0' COMMENT '置顶(1:置顶,0:非置顶)',
  `tuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '赞用户ids',
  `cuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '踩用户ids',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分礼品评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `discussjifenlipin`
--

LOCK TABLES `discussjifenlipin` WRITE;
/*!40000 ALTER TABLE `discussjifenlipin` DISABLE KEYS */;
/*!40000 ALTER TABLE `discussjifenlipin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `discussjiuzhuzhishi`
--

DROP TABLE IF EXISTS `discussjiuzhuzhishi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `discussjiuzhuzhishi` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `refid` bigint(20) NOT NULL COMMENT '关联表id',
  `userid` bigint(20) NOT NULL COMMENT '用户id',
  `avatarurl` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `nickname` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '评论内容',
  `reply` longtext COLLATE utf8mb4_unicode_ci COMMENT '回复内容',
  `thumbsupnum` int(11) DEFAULT '0' COMMENT '赞',
  `crazilynum` int(11) DEFAULT '0' COMMENT '踩',
  `istop` int(11) DEFAULT '0' COMMENT '置顶(1:置顶,0:非置顶)',
  `tuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '赞用户ids',
  `cuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '踩用户ids',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='救助知识评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `discussjiuzhuzhishi`
--

LOCK TABLES `discussjiuzhuzhishi` WRITE;
/*!40000 ALTER TABLE `discussjiuzhuzhishi` DISABLE KEYS */;
/*!40000 ALTER TABLE `discussjiuzhuzhishi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `discussliulangdongwu`
--

DROP TABLE IF EXISTS `discussliulangdongwu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `discussliulangdongwu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `refid` bigint(20) NOT NULL COMMENT '关联表id',
  `userid` bigint(20) NOT NULL COMMENT '用户id',
  `avatarurl` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `nickname` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '评论内容',
  `reply` longtext COLLATE utf8mb4_unicode_ci COMMENT '回复内容',
  `thumbsupnum` int(11) DEFAULT '0' COMMENT '赞',
  `crazilynum` int(11) DEFAULT '0' COMMENT '踩',
  `istop` int(11) DEFAULT '0' COMMENT '置顶(1:置顶,0:非置顶)',
  `tuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '赞用户ids',
  `cuserids` longtext COLLATE utf8mb4_unicode_ci COMMENT '踩用户ids',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='流浪动物评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `discussliulangdongwu`
--

LOCK TABLES `discussliulangdongwu` WRITE;
/*!40000 ALTER TABLE `discussliulangdongwu` DISABLE KEYS */;
/*!40000 ALTER TABLE `discussliulangdongwu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dongwuleixing`
--

DROP TABLE IF EXISTS `dongwuleixing`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `dongwuleixing` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `dongwuleixing` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '动物类型',
  PRIMARY KEY (`id`),
  UNIQUE KEY `dongwuleixing` (`dongwuleixing`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='动物类型';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dongwuleixing`
--

LOCK TABLES `dongwuleixing` WRITE;
/*!40000 ALTER TABLE `dongwuleixing` DISABLE KEYS */;
INSERT INTO `dongwuleixing` VALUES (1,'2025-09-26 01:59:22','柴犬'),(2,'2025-09-26 01:59:22','德国牧羊犬'),(3,'2025-09-26 01:59:22','巴哥犬'),(4,'2025-09-26 01:59:22','泰迪犬'),(5,'2025-09-26 01:59:22','金毛寻回犬'),(6,'2025-09-26 01:59:22','吉娃娃'),(7,'2025-09-26 01:59:22','拉布拉多犬'),(8,'2025-09-26 01:59:22','哈士奇');
/*!40000 ALTER TABLE `dongwuleixing` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forum`
--

DROP TABLE IF EXISTS `forum`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `forum` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '帖子标题',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '帖子内容',
  `parentid` bigint(20) DEFAULT NULL COMMENT '父节点id',
  `username` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `avatarurl` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `isdone` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '状态',
  `istop` int(11) DEFAULT '0' COMMENT '是否置顶',
  `toptime` datetime DEFAULT NULL COMMENT '置顶时间',
  `cover` longtext COLLATE utf8mb4_unicode_ci COMMENT '封面',
  `isanon` int(11) DEFAULT '0' COMMENT '是否匿名(1:是,0:否)',
  `delflag` int(11) DEFAULT '0' COMMENT '是否删除(1:是,0:否)',
  `typename` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类名称',
  `userid` bigint(20) DEFAULT NULL COMMENT '用户id',
  PRIMARY KEY (`id`),
  KEY `typename` (`typename`),
  CONSTRAINT `forum_ibfk_1` FOREIGN KEY (`typename`) REFERENCES `forumtype` (`typename`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='社区互动';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forum`
--

LOCK TABLES `forum` WRITE;
/*!40000 ALTER TABLE `forum` DISABLE KEYS */;
INSERT INTO `forum` VALUES (1,'2025-09-26 01:59:22','帖子标题1','帖子内容1',0,'用户名1','upload/forum_avatarurl1.jpg,upload/forum_avatarurl2.jpg,upload/forum_avatarurl3.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover1.jpg,upload/forum_cover2.jpg,upload/forum_cover3.jpg',1,0,'分类名称1',1),(2,'2025-09-26 01:59:22','帖子标题2','帖子内容2',0,'用户名2','upload/forum_avatarurl2.jpg,upload/forum_avatarurl3.jpg,upload/forum_avatarurl4.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover2.jpg,upload/forum_cover3.jpg,upload/forum_cover4.jpg',2,1,'分类名称2',2),(3,'2025-09-26 01:59:22','帖子标题3','帖子内容3',0,'用户名3','upload/forum_avatarurl3.jpg,upload/forum_avatarurl4.jpg,upload/forum_avatarurl5.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover3.jpg,upload/forum_cover4.jpg,upload/forum_cover5.jpg',3,0,'分类名称3',3),(4,'2025-09-26 01:59:22','帖子标题4','帖子内容4',0,'用户名4','upload/forum_avatarurl4.jpg,upload/forum_avatarurl5.jpg,upload/forum_avatarurl6.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover4.jpg,upload/forum_cover5.jpg,upload/forum_cover6.jpg',4,0,'分类名称4',4),(5,'2025-09-26 01:59:22','帖子标题5','帖子内容5',0,'用户名5','upload/forum_avatarurl5.jpg,upload/forum_avatarurl6.jpg,upload/forum_avatarurl7.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover5.jpg,upload/forum_cover6.jpg,upload/forum_cover7.jpg',5,0,'分类名称5',5),(6,'2025-09-26 01:59:22','帖子标题6','帖子内容6',0,'用户名6','upload/forum_avatarurl6.jpg,upload/forum_avatarurl7.jpg,upload/forum_avatarurl8.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover6.jpg,upload/forum_cover7.jpg,upload/forum_cover8.jpg',6,0,'分类名称6',6),(7,'2025-09-26 01:59:22','帖子标题7','帖子内容7',0,'用户名7','upload/forum_avatarurl7.jpg,upload/forum_avatarurl8.jpg,upload/forum_avatarurl1.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover7.jpg,upload/forum_cover8.jpg,upload/forum_cover1.jpg',7,0,'分类名称7',7),(8,'2025-09-26 01:59:22','帖子标题8','帖子内容8',0,'用户名8','upload/forum_avatarurl8.jpg,upload/forum_avatarurl1.jpg,upload/forum_avatarurl2.jpg','开放',0,'2025-09-26 09:59:22','upload/forum_cover8.jpg,upload/forum_cover1.jpg,upload/forum_cover2.jpg',8,0,'分类名称8',8),(9,'2025-09-26 03:10:41','发贴','<p>发贴</p>',0,'11',NULL,'开放',1,'2025-09-26 11:18:05','upload/1758856240840_115.jpg',0,0,'分类名称1',1758856187354),(10,'2025-09-26 03:10:48',NULL,'<p>回贴</p>',2,'11','upload/1758856184745_501.jpg',NULL,0,NULL,NULL,0,0,NULL,1758856187354);
/*!40000 ALTER TABLE `forum` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forumreport`
--

DROP TABLE IF EXISTS `forumreport`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `forumreport` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `forumid` bigint(20) DEFAULT NULL COMMENT '论坛id',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '帖子标题',
  `userid` bigint(20) NOT NULL COMMENT '举报用户id',
  `username` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '举报用户名',
  `reporteduserid` bigint(20) NOT NULL COMMENT '被举报用户id',
  `reportedusername` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '被举报用户名',
  `reason` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '举报原因',
  `picture` longtext COLLATE utf8mb4_unicode_ci COMMENT '图片补充',
  `handleadvise` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '处理建议',
  `status` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT '处理中' COMMENT '状态',
  `reporttype` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT '主题帖举报' COMMENT '举报类型',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='论坛举报';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forumreport`
--

LOCK TABLES `forumreport` WRITE;
/*!40000 ALTER TABLE `forumreport` DISABLE KEYS */;
INSERT INTO `forumreport` VALUES (1,'2025-09-26 01:59:22',1,'帖子标题1',1,'举报用户名1',1,'被举报用户名1','举报原因1','upload/forumreport_picture1.jpg,upload/forumreport_picture2.jpg,upload/forumreport_picture3.jpg','处理建议1','处理中','主题帖举报'),(2,'2025-09-26 01:59:22',2,'帖子标题2',2,'举报用户名2',2,'被举报用户名2','举报原因2','upload/forumreport_picture2.jpg,upload/forumreport_picture3.jpg,upload/forumreport_picture4.jpg','处理建议2','处理中','主题帖举报'),(3,'2025-09-26 01:59:22',3,'帖子标题3',3,'举报用户名3',3,'被举报用户名3','举报原因3','upload/forumreport_picture3.jpg,upload/forumreport_picture4.jpg,upload/forumreport_picture5.jpg','处理建议3','处理中','主题帖举报'),(4,'2025-09-26 01:59:22',4,'帖子标题4',4,'举报用户名4',4,'被举报用户名4','举报原因4','upload/forumreport_picture4.jpg,upload/forumreport_picture5.jpg,upload/forumreport_picture6.jpg','处理建议4','处理中','主题帖举报'),(5,'2025-09-26 01:59:22',5,'帖子标题5',5,'举报用户名5',5,'被举报用户名5','举报原因5','upload/forumreport_picture5.jpg,upload/forumreport_picture6.jpg,upload/forumreport_picture7.jpg','处理建议5','处理中','主题帖举报'),(6,'2025-09-26 01:59:22',6,'帖子标题6',6,'举报用户名6',6,'被举报用户名6','举报原因6','upload/forumreport_picture6.jpg,upload/forumreport_picture7.jpg,upload/forumreport_picture8.jpg','处理建议6','处理中','主题帖举报'),(7,'2025-09-26 01:59:22',7,'帖子标题7',7,'举报用户名7',7,'被举报用户名7','举报原因7','upload/forumreport_picture7.jpg,upload/forumreport_picture8.jpg,upload/forumreport_picture1.jpg','处理建议7','处理中','主题帖举报'),(8,'2025-09-26 01:59:22',8,'帖子标题8',8,'举报用户名8',8,'被举报用户名8','举报原因8','upload/forumreport_picture8.jpg,upload/forumreport_picture1.jpg,upload/forumreport_picture2.jpg','处理建议8','处理中','主题帖举报'),(9,'2025-09-26 03:10:53',2,'帖子标题2',1758856187354,'11',2,'用户名2','举报','','举报','已处理','主题帖举报');
/*!40000 ALTER TABLE `forumreport` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forumtype`
--

DROP TABLE IF EXISTS `forumtype`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `forumtype` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `typename` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类名称',
  PRIMARY KEY (`id`),
  KEY `forumtype_kdgf` (`typename`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='论坛类型';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forumtype`
--

LOCK TABLES `forumtype` WRITE;
/*!40000 ALTER TABLE `forumtype` DISABLE KEYS */;
INSERT INTO `forumtype` VALUES (1,'2025-09-26 01:59:22','分类名称1'),(2,'2025-09-26 01:59:22','分类名称2'),(3,'2025-09-26 01:59:22','分类名称3'),(4,'2025-09-26 01:59:22','分类名称4'),(5,'2025-09-26 01:59:22','分类名称5'),(6,'2025-09-26 01:59:22','分类名称6'),(7,'2025-09-26 01:59:22','分类名称7'),(8,'2025-09-26 01:59:22','分类名称8');
/*!40000 ALTER TABLE `forumtype` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `huodongbaoming`
--

DROP TABLE IF EXISTS `huodongbaoming`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `huodongbaoming` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `huodongmingcheng` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '活动名称',
  `baomingshijian` datetime DEFAULT NULL COMMENT '报名时间',
  `yonghuzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户账号',
  `yonghuxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户姓名',
  `shoujihaoma` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号码',
  `baomingbeizhu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '报名备注',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='活动报名';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `huodongbaoming`
--

LOCK TABLES `huodongbaoming` WRITE;
/*!40000 ALTER TABLE `huodongbaoming` DISABLE KEYS */;
INSERT INTO `huodongbaoming` VALUES (1,'2025-09-26 01:59:22','大型活动协助','2025-09-26 09:59:22','112','陈浩然','手机号码1','报名备注1'),(2,'2025-09-26 01:59:22','食品安全宣传','2025-09-26 09:59:22','128','韩雨桐','手机号码2','报名备注2'),(3,'2025-09-26 01:59:22','应急知识普及','2025-09-26 09:59:22','115','徐梦琪','手机号码3','报名备注3'),(4,'2025-09-26 01:59:22','图书整理归档','2025-09-26 09:59:22','123','胡皓轩','手机号码4','报名备注4'),(5,'2025-09-26 01:59:22','残障帮扶服务','2025-09-26 09:59:22','129','冯子轩','手机号码5','报名备注5'),(6,'2025-09-26 01:59:22','流浪动物救助','2025-09-26 09:59:22','111','梁美丽','手机号码6','报名备注6'),(7,'2025-09-26 01:59:22','助老暖心行动','2025-09-26 09:59:22','117','高雨欣','手机号码7','报名备注7'),(8,'2025-09-26 01:59:22','孤寡老人送餐','2025-09-26 09:59:22','113','赵思雨','手机号码8','报名备注8'),(9,'2025-09-26 03:15:48','活动名称1','2025-09-26 11:15:44','11','王子','13524115211','');
/*!40000 ALTER TABLE `huodongbaoming` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jifenduihuan`
--

DROP TABLE IF EXISTS `jifenduihuan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jifenduihuan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `bianhao` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '编号',
  `mingcheng` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `jifen` int(11) DEFAULT NULL COMMENT '所需积分',
  `zhiyuanzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿账号',
  `zhiyuanxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿姓名',
  `duihuanshijian` datetime DEFAULT NULL COMMENT '兑换时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分兑换';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jifenduihuan`
--

LOCK TABLES `jifenduihuan` WRITE;
/*!40000 ALTER TABLE `jifenduihuan` DISABLE KEYS */;
INSERT INTO `jifenduihuan` VALUES (1,'2025-09-26 01:59:22','编号1','索尼WH-1000XM5',1,'1137','罗子墨','2025-09-26 09:59:22'),(2,'2025-09-26 01:59:22','编号2','小米手环8',2,'1136','何佳怡','2025-09-26 09:59:22'),(3,'2025-09-26 01:59:22','编号3','YSL圣罗兰小金条口红',3,'1132','孙皓轩','2025-09-26 09:59:22'),(4,'2025-09-26 01:59:22','编号4','茅台飞天53度',4,'1138','谢雨桐','2025-09-26 09:59:22'),(5,'2025-09-26 01:59:22','编号5','大疆Mini3Pro',5,'1135','郭梓涵','2025-09-26 09:59:22'),(6,'2025-09-26 01:59:22','编号6','戴森AirwrapComplete',6,'1124','赵雨桐','2025-09-26 09:59:22'),(7,'2025-09-26 01:59:22','编号7','华为MatePad11',7,'1123','陈宇恒','2025-09-26 09:59:22'),(8,'2025-09-26 01:59:22','编号8','北面TheNorthFace羽绒服',8,'1125','林梦琪','2025-09-26 09:59:22'),(9,'2025-09-26 03:17:10','8888888888','北面TheNorthFace羽绒服',18,'22','林梦琪','2025-09-26 11:17:06');
/*!40000 ALTER TABLE `jifenduihuan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jifenlipin`
--

DROP TABLE IF EXISTS `jifenlipin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jifenlipin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `bianhao` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '编号',
  `mingcheng` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `fenlei` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类',
  `lipinfengmian` longtext COLLATE utf8mb4_unicode_ci COMMENT '礼品封面',
  `guige` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '规格',
  `jifen` int(11) NOT NULL COMMENT '所需积分',
  `discussnum` int(11) DEFAULT '0' COMMENT '评论数',
  `storeupnum` int(11) DEFAULT '0' COMMENT '收藏数',
  PRIMARY KEY (`id`),
  UNIQUE KEY `bianhao` (`bianhao`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分礼品';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jifenlipin`
--

LOCK TABLES `jifenlipin` WRITE;
/*!40000 ALTER TABLE `jifenlipin` DISABLE KEYS */;
INSERT INTO `jifenlipin` VALUES (1,'2025-09-26 01:59:22','1111111111','索尼WH-1000XM5','耳机','upload/jifenlipin_索尼WH-1000XM51.jpg,upload/jifenlipin_索尼WH-1000XM52.jpg,upload/jifenlipin_索尼WH-1000XM53.jpg','标准版',1,0,2),(2,'2025-09-26 01:59:22','2222222222','小米手环8','智能穿戴','upload/jifenlipin_小米手环81.jpg,upload/jifenlipin_小米手环82.jpg,upload/jifenlipin_小米手环83.jpg','标准版',2,0,2),(3,'2025-09-26 01:59:22','3333333333','YSL圣罗兰小金条口红','美妆','upload/jifenlipin_YSL圣罗兰小金条口红1.jpg,upload/jifenlipin_YSL圣罗兰小金条口红2.jpg,upload/jifenlipin_YSL圣罗兰小金条口红3.jpg','2.2g',3,0,3),(4,'2025-09-26 01:59:22','4444444444','茅台飞天53度','白酒','upload/jifenlipin_茅台飞天53度1.jpg,upload/jifenlipin_茅台飞天53度2.jpg,upload/jifenlipin_茅台飞天53度3.jpg','500ml',4,0,4),(5,'2025-09-26 01:59:22','5555555555','大疆Mini3Pro','无人机','upload/jifenlipin_大疆Mini3Pro1.jpg,upload/jifenlipin_大疆Mini3Pro2.jpg,upload/jifenlipin_大疆Mini3Pro3.jpg','畅飞套装',5,0,5),(6,'2025-09-26 01:59:22','6666666666','戴森AirwrapComplete','美发器','upload/jifenlipin_戴森AirwrapComplete1.jpg,upload/jifenlipin_戴森AirwrapComplete2.jpg,upload/jifenlipin_戴森AirwrapComplete3.jpg','完整版',6,0,6),(7,'2025-09-26 01:59:22','7777777777','华为MatePad11','平板电脑','upload/jifenlipin_华为MatePad111.jpg,upload/jifenlipin_华为MatePad112.jpg,upload/jifenlipin_华为MatePad113.jpg','128GB',7,0,7),(8,'2025-09-26 01:59:22','8888888888','北面TheNorthFace羽绒服','服装','upload/jifenlipin_北面TheNorthFace羽绒服1.jpg,upload/jifenlipin_北面TheNorthFace羽绒服2.jpg,upload/jifenlipin_北面TheNorthFace羽绒服3.jpg','XL码',8,0,8);
/*!40000 ALTER TABLE `jifenlipin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jiuzhutuandui`
--

DROP TABLE IF EXISTS `jiuzhutuandui`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jiuzhutuandui` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `tuanduimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '团队名称',
  `mima` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '密码',
  `fuzeren` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '负责人',
  `touxiang` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `diqu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '地区',
  `tuanduijianjie` longtext COLLATE utf8mb4_unicode_ci COMMENT '团队简介',
  `rongyujiangxiang` longtext COLLATE utf8mb4_unicode_ci COMMENT '荣誉奖项',
  `lianxifangshi` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系方式',
  PRIMARY KEY (`id`),
  UNIQUE KEY `tuanduimingcheng` (`tuanduimingcheng`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='救助团队';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jiuzhutuandui`
--

LOCK TABLES `jiuzhutuandui` WRITE;
/*!40000 ALTER TABLE `jiuzhutuandui` DISABLE KEYS */;
INSERT INTO `jiuzhutuandui` VALUES (31,'2025-09-26 01:59:21','团队名称1','ED5wLgc3Mnw=','负责人1','upload/jiuzhutuandui_touxiang1.jpg','地区1','团队简介1','荣誉奖项1','13823888881'),(32,'2025-09-26 01:59:21','团队名称2','ED5wLgc3Mnw=','负责人2','upload/jiuzhutuandui_touxiang2.jpg','地区2','团队简介2','荣誉奖项2','13823888882'),(33,'2025-09-26 01:59:21','团队名称3','ED5wLgc3Mnw=','负责人3','upload/jiuzhutuandui_touxiang3.jpg','地区3','团队简介3','荣誉奖项3','13823888883'),(34,'2025-09-26 01:59:21','团队名称4','ED5wLgc3Mnw=','负责人4','upload/jiuzhutuandui_touxiang4.jpg','地区4','团队简介4','荣誉奖项4','13823888884'),(35,'2025-09-26 01:59:21','团队名称5','ED5wLgc3Mnw=','负责人5','upload/jiuzhutuandui_touxiang5.jpg','地区5','团队简介5','荣誉奖项5','13823888885'),(36,'2025-09-26 01:59:21','团队名称6','ED5wLgc3Mnw=','负责人6','upload/jiuzhutuandui_touxiang6.jpg','地区6','团队简介6','荣誉奖项6','13823888886'),(37,'2025-09-26 01:59:21','团队名称7','ED5wLgc3Mnw=','负责人7','upload/jiuzhutuandui_touxiang7.jpg','地区7','团队简介7','荣誉奖项7','13823888887'),(38,'2025-09-26 01:59:21','团队名称8','ED5wLgc3Mnw=','负责人8','upload/jiuzhutuandui_touxiang8.jpg','地区8','团队简介8','荣誉奖项8','13823888888');
/*!40000 ALTER TABLE `jiuzhutuandui` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jiuzhuxinxi`
--

DROP TABLE IF EXISTS `jiuzhuxinxi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jiuzhuxinxi` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `jiuzhubiaoti` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '救助标题',
  `chongwuxingbie` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '宠物性别',
  `chongwunianling` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '宠物年龄',
  `dongwuleixing` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物类型',
  `chongwutupian` longtext COLLATE utf8mb4_unicode_ci COMMENT '宠物图片',
  `qiuzhuneirong` longtext COLLATE utf8mb4_unicode_ci COMMENT '求助内容',
  `jiuzhudidian` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '救助地点',
  `fabushijian` datetime DEFAULT NULL COMMENT '发布时间',
  `yonghuzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户账号',
  `yonghuxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户姓名',
  `sfsh` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT '待审核' COMMENT '是否审核',
  `shhf` longtext COLLATE utf8mb4_unicode_ci COMMENT '审核回复',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='救助信息';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jiuzhuxinxi`
--

LOCK TABLES `jiuzhuxinxi` WRITE;
/*!40000 ALTER TABLE `jiuzhuxinxi` DISABLE KEYS */;
INSERT INTO `jiuzhuxinxi` VALUES (1,'2025-09-26 01:59:22','救助标题1','公','宠物年龄1','柴犬','upload/jiuzhuxinxi_chongwutupian1.jpg,upload/jiuzhuxinxi_chongwutupian2.jpg,upload/jiuzhuxinxi_chongwutupian3.jpg','求助内容1','救助地点1','2025-09-26 09:59:22','112','陈浩然','是',''),(2,'2025-09-26 01:59:22','救助标题2','公','宠物年龄2','德国牧羊犬','upload/jiuzhuxinxi_chongwutupian2.jpg,upload/jiuzhuxinxi_chongwutupian3.jpg,upload/jiuzhuxinxi_chongwutupian4.jpg','求助内容2','救助地点2','2025-09-26 09:59:22','128','韩雨桐','是',''),(3,'2025-09-26 01:59:22','救助标题3','公','宠物年龄3','巴哥犬','upload/jiuzhuxinxi_chongwutupian3.jpg,upload/jiuzhuxinxi_chongwutupian4.jpg,upload/jiuzhuxinxi_chongwutupian5.jpg','求助内容3','救助地点3','2025-09-26 09:59:22','115','徐梦琪','是',''),(4,'2025-09-26 01:59:22','救助标题4','公','宠物年龄4','泰迪犬','upload/jiuzhuxinxi_chongwutupian4.jpg,upload/jiuzhuxinxi_chongwutupian5.jpg,upload/jiuzhuxinxi_chongwutupian6.jpg','求助内容4','救助地点4','2025-09-26 09:59:22','123','胡皓轩','是',''),(5,'2025-09-26 01:59:22','救助标题5','公','宠物年龄5','金毛寻回犬','upload/jiuzhuxinxi_chongwutupian5.jpg,upload/jiuzhuxinxi_chongwutupian6.jpg,upload/jiuzhuxinxi_chongwutupian7.jpg','求助内容5','救助地点5','2025-09-26 09:59:22','129','冯子轩','是',''),(6,'2025-09-26 01:59:22','救助标题6','公','宠物年龄6','吉娃娃','upload/jiuzhuxinxi_chongwutupian6.jpg,upload/jiuzhuxinxi_chongwutupian7.jpg,upload/jiuzhuxinxi_chongwutupian8.jpg','求助内容6','救助地点6','2025-09-26 09:59:22','111','梁美丽','是',''),(7,'2025-09-26 01:59:22','救助标题7','公','宠物年龄7','拉布拉多犬','upload/jiuzhuxinxi_chongwutupian7.jpg,upload/jiuzhuxinxi_chongwutupian8.jpg,upload/jiuzhuxinxi_chongwutupian1.jpg','求助内容7','救助地点7','2025-09-26 09:59:22','117','高雨欣','是',''),(8,'2025-09-26 01:59:22','救助标题8','公','宠物年龄8','哈士奇','upload/jiuzhuxinxi_chongwutupian8.jpg,upload/jiuzhuxinxi_chongwutupian1.jpg,upload/jiuzhuxinxi_chongwutupian2.jpg','求助内容8','救助地点8','2025-09-26 09:59:22','113','赵思雨','是',''),(9,'2025-09-26 03:15:28','发现小动物','母','2','哈士奇','upload/1758856519278_841.jpg','求助力','116.286081;39.989042;北京市海淀区海淀镇海淀三山五园绿道','2025-09-26 11:15:03','11','王子','待审核',NULL);
/*!40000 ALTER TABLE `jiuzhuxinxi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jiuzhuzhishi`
--

DROP TABLE IF EXISTS `jiuzhuzhishi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jiuzhuzhishi` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `zhishimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '知识名称',
  `zhishifenlei` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '知识分类',
  `shipin` longtext COLLATE utf8mb4_unicode_ci COMMENT '视频',
  `fengmian` longtext COLLATE utf8mb4_unicode_ci COMMENT '封面',
  `shiyongdongwu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '适用动物',
  `jijiuzhishi` longtext COLLATE utf8mb4_unicode_ci COMMENT '急救知识',
  `faburiqi` date DEFAULT NULL COMMENT '发布日期',
  `thumbsupnum` int(11) DEFAULT '0' COMMENT '赞',
  `crazilynum` int(11) DEFAULT '0' COMMENT '踩',
  `discussnum` int(11) DEFAULT '0' COMMENT '评论数',
  `storeupnum` int(11) DEFAULT '0' COMMENT '收藏数',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='救助知识';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jiuzhuzhishi`
--

LOCK TABLES `jiuzhuzhishi` WRITE;
/*!40000 ALTER TABLE `jiuzhuzhishi` DISABLE KEYS */;
INSERT INTO `jiuzhuzhishi` VALUES (1,'2025-09-26 01:59:22','知识名称1','知识分类1','','upload/jiuzhuzhishi_fengmian1.jpg,upload/jiuzhuzhishi_fengmian2.jpg,upload/jiuzhuzhishi_fengmian3.jpg','适用动物1','急救知识1','2025-09-26',1,1,0,1),(2,'2025-09-26 01:59:22','知识名称2','知识分类2','','upload/jiuzhuzhishi_fengmian2.jpg,upload/jiuzhuzhishi_fengmian3.jpg,upload/jiuzhuzhishi_fengmian4.jpg','适用动物2','急救知识2','2025-09-26',2,2,0,2),(3,'2025-09-26 01:59:22','知识名称3','知识分类3','','upload/jiuzhuzhishi_fengmian3.jpg,upload/jiuzhuzhishi_fengmian4.jpg,upload/jiuzhuzhishi_fengmian5.jpg','适用动物3','急救知识3','2025-09-26',3,3,0,3),(4,'2025-09-26 01:59:22','知识名称4','知识分类4','','upload/jiuzhuzhishi_fengmian4.jpg,upload/jiuzhuzhishi_fengmian5.jpg,upload/jiuzhuzhishi_fengmian6.jpg','适用动物4','急救知识4','2025-09-26',4,4,0,4),(5,'2025-09-26 01:59:22','知识名称5','知识分类5','','upload/jiuzhuzhishi_fengmian5.jpg,upload/jiuzhuzhishi_fengmian6.jpg,upload/jiuzhuzhishi_fengmian7.jpg','适用动物5','急救知识5','2025-09-26',5,5,0,5),(6,'2025-09-26 01:59:22','知识名称6','知识分类6','','upload/jiuzhuzhishi_fengmian6.jpg,upload/jiuzhuzhishi_fengmian7.jpg,upload/jiuzhuzhishi_fengmian8.jpg','适用动物6','急救知识6','2025-09-26',6,6,0,6),(7,'2025-09-26 01:59:22','知识名称7','知识分类7','','upload/jiuzhuzhishi_fengmian7.jpg,upload/jiuzhuzhishi_fengmian8.jpg,upload/jiuzhuzhishi_fengmian1.jpg','适用动物7','急救知识7','2025-09-26',7,7,0,7),(8,'2025-09-26 01:59:22','知识名称8','知识分类8','','upload/jiuzhuzhishi_fengmian8.jpg,upload/jiuzhuzhishi_fengmian1.jpg,upload/jiuzhuzhishi_fengmian2.jpg','适用动物8','急救知识8','2025-09-26',8,8,0,8);
/*!40000 ALTER TABLE `jiuzhuzhishi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `juanzengjilu`
--

DROP TABLE IF EXISTS `juanzengjilu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `juanzengjilu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `jiuzhuxiangmu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '救助项目',
  `xiangmufenlei` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '项目分类',
  `fengmian` longtext COLLATE utf8mb4_unicode_ci COMMENT '封面',
  `shijian` date DEFAULT NULL COMMENT '时间',
  `yonghuzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户账号',
  `yonghuxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户姓名',
  `juanzengjine` double NOT NULL COMMENT '捐赠金额',
  `tuanduimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '团队名称',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='捐赠记录';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `juanzengjilu`
--

LOCK TABLES `juanzengjilu` WRITE;
/*!40000 ALTER TABLE `juanzengjilu` DISABLE KEYS */;
INSERT INTO `juanzengjilu` VALUES (1,'2025-09-26 01:59:22','救助项目1','项目分类1','upload/juanzengjilu_fengmian1.jpg,upload/juanzengjilu_fengmian2.jpg,upload/juanzengjilu_fengmian3.jpg','2025-09-26','112','陈浩然',1,'团队名称1'),(2,'2025-09-26 01:59:22','救助项目2','项目分类2','upload/juanzengjilu_fengmian2.jpg,upload/juanzengjilu_fengmian3.jpg,upload/juanzengjilu_fengmian4.jpg','2025-09-26','128','韩雨桐',2,'团队名称2'),(3,'2025-09-26 01:59:22','救助项目3','项目分类3','upload/juanzengjilu_fengmian3.jpg,upload/juanzengjilu_fengmian4.jpg,upload/juanzengjilu_fengmian5.jpg','2025-09-26','115','徐梦琪',3,'团队名称3'),(4,'2025-09-26 01:59:22','救助项目4','项目分类4','upload/juanzengjilu_fengmian4.jpg,upload/juanzengjilu_fengmian5.jpg,upload/juanzengjilu_fengmian6.jpg','2025-09-26','123','胡皓轩',4,'团队名称4'),(5,'2025-09-26 01:59:22','救助项目5','项目分类5','upload/juanzengjilu_fengmian5.jpg,upload/juanzengjilu_fengmian6.jpg,upload/juanzengjilu_fengmian7.jpg','2025-09-26','129','冯子轩',5,'团队名称5'),(6,'2025-09-26 01:59:22','救助项目6','项目分类6','upload/juanzengjilu_fengmian6.jpg,upload/juanzengjilu_fengmian7.jpg,upload/juanzengjilu_fengmian8.jpg','2025-09-26','111','梁美丽',6,'团队名称6'),(7,'2025-09-26 01:59:22','救助项目7','项目分类7','upload/juanzengjilu_fengmian7.jpg,upload/juanzengjilu_fengmian8.jpg,upload/juanzengjilu_fengmian1.jpg','2025-09-26','117','高雨欣',7,'团队名称7'),(8,'2025-09-26 01:59:22','救助项目8','项目分类8','upload/juanzengjilu_fengmian8.jpg,upload/juanzengjilu_fengmian1.jpg,upload/juanzengjilu_fengmian2.jpg','2025-09-26','113','赵思雨',8,'团队名称8'),(9,'2025-09-26 03:14:54','救助项目8','项目分类8','upload/mujizijin_fengmian8.jpg','2025-09-26','11','王子',1111,'团队名称8');
/*!40000 ALTER TABLE `juanzengjilu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lingyangshenqing`
--

DROP TABLE IF EXISTS `lingyangshenqing`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `lingyangshenqing` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `dongwubianhao` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物编号',
  `dongwumingcheng` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物名称',
  `dongwuleixing` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物类型',
  `dongwuzhaopian` longtext COLLATE utf8mb4_unicode_ci COMMENT '动物照片',
  `dongwuxingbie` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物性别',
  `dongwunianling` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物年龄',
  `yonghuzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户账号',
  `yonghuxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户姓名',
  `zijinzhuangkuang` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '资金状况',
  `chongwuzhusuo` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '宠物住所',
  `buchongshuoming` longtext COLLATE utf8mb4_unicode_ci COMMENT '补充说明',
  `tuanduimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '团队名称',
  `sfsh` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT '待审核' COMMENT '是否审核',
  `shhf` longtext COLLATE utf8mb4_unicode_ci COMMENT '审核回复',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='领养申请';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lingyangshenqing`
--

LOCK TABLES `lingyangshenqing` WRITE;
/*!40000 ALTER TABLE `lingyangshenqing` DISABLE KEYS */;
INSERT INTO `lingyangshenqing` VALUES (1,'2025-09-26 01:59:22','动物编号1','柴犬','柴犬','upload/lingyangshenqing_柴犬1.jpg,upload/lingyangshenqing_柴犬2.jpg,upload/lingyangshenqing_柴犬3.jpg','动物性别1','动物年龄1','112','陈浩然','资金状况1','宠物住所1','补充说明1','团队名称1','是',''),(2,'2025-09-26 01:59:22','动物编号2','德国牧羊犬','德国牧羊犬','upload/lingyangshenqing_德国牧羊犬1.jpg,upload/lingyangshenqing_德国牧羊犬2.jpg,upload/lingyangshenqing_德国牧羊犬3.jpg','动物性别2','动物年龄2','128','韩雨桐','资金状况2','宠物住所2','补充说明2','团队名称2','是',''),(3,'2025-09-26 01:59:22','动物编号3','巴哥犬','巴哥犬','upload/lingyangshenqing_巴哥犬1.jpg,upload/lingyangshenqing_巴哥犬2.jpg,upload/lingyangshenqing_巴哥犬3.jpg','动物性别3','动物年龄3','115','徐梦琪','资金状况3','宠物住所3','补充说明3','团队名称3','是',''),(4,'2025-09-26 01:59:22','动物编号4','泰迪犬','泰迪犬','upload/lingyangshenqing_泰迪犬1.jpg,upload/lingyangshenqing_泰迪犬2.jpg,upload/lingyangshenqing_泰迪犬3.jpg','动物性别4','动物年龄4','123','胡皓轩','资金状况4','宠物住所4','补充说明4','团队名称4','是',''),(5,'2025-09-26 01:59:22','动物编号5','金毛寻回犬','金毛寻回犬','upload/lingyangshenqing_金毛寻回犬1.jpg,upload/lingyangshenqing_金毛寻回犬2.jpg,upload/lingyangshenqing_金毛寻回犬3.jpg','动物性别5','动物年龄5','129','冯子轩','资金状况5','宠物住所5','补充说明5','团队名称5','是',''),(6,'2025-09-26 01:59:22','动物编号6','吉娃娃','吉娃娃','upload/lingyangshenqing_吉娃娃1.jpg,upload/lingyangshenqing_吉娃娃2.jpg,upload/lingyangshenqing_吉娃娃3.jpg','动物性别6','动物年龄6','111','梁美丽','资金状况6','宠物住所6','补充说明6','团队名称6','是',''),(7,'2025-09-26 01:59:22','动物编号7','拉布拉多犬','拉布拉多犬','upload/lingyangshenqing_拉布拉多犬1.jpg,upload/lingyangshenqing_拉布拉多犬2.jpg,upload/lingyangshenqing_拉布拉多犬3.jpg','动物性别7','动物年龄7','117','高雨欣','资金状况7','宠物住所7','补充说明7','团队名称7','是',''),(8,'2025-09-26 01:59:22','动物编号8','哈士奇','哈士奇','upload/lingyangshenqing_哈士奇1.jpg,upload/lingyangshenqing_哈士奇2.jpg,upload/lingyangshenqing_哈士奇3.jpg','动物性别8','动物年龄8','113','赵思雨','资金状况8','宠物住所8','补充说明8','团队名称8','是',''),(9,'2025-09-26 03:12:22','22','才才','金毛寻回犬','upload/1758856300446_979.jpg','公','2','11','王子','','','申请领养','团队名称8','是','确认');
/*!40000 ALTER TABLE `lingyangshenqing` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `liulangdongwu`
--

DROP TABLE IF EXISTS `liulangdongwu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `liulangdongwu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `dongwubianhao` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物编号',
  `dongwumingcheng` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物名称',
  `dongwuleixing` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物类型',
  `dongwuzhaopian` longtext COLLATE utf8mb4_unicode_ci COMMENT '动物照片',
  `dongwuxingbie` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物性别',
  `dongwunianling` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '动物年龄',
  `jiankangzhuangtai` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '健康状态',
  `yimiaojiezhong` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '疫苗接种',
  `dongwumiaoshu` longtext COLLATE utf8mb4_unicode_ci COMMENT '动物描述',
  `jiuzhuzhuangtai` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '救助状态',
  `tuanduimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '团队名称',
  `thumbsupnum` int(11) DEFAULT '0' COMMENT '赞',
  `crazilynum` int(11) DEFAULT '0' COMMENT '踩',
  `clicktime` datetime DEFAULT NULL COMMENT '最近点击时间',
  `clicknum` int(11) DEFAULT '0' COMMENT '点击次数',
  `discussnum` int(11) DEFAULT '0' COMMENT '评论数',
  `storeupnum` int(11) DEFAULT '0' COMMENT '收藏数',
  PRIMARY KEY (`id`),
  UNIQUE KEY `dongwubianhao` (`dongwubianhao`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='流浪动物';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `liulangdongwu`
--

LOCK TABLES `liulangdongwu` WRITE;
/*!40000 ALTER TABLE `liulangdongwu` DISABLE KEYS */;
INSERT INTO `liulangdongwu` VALUES (1,'2025-09-26 01:59:22','动物编号1','柴犬','柴犬','upload/liulangdongwu_柴犬1.jpg,upload/liulangdongwu_柴犬2.jpg,upload/liulangdongwu_柴犬3.jpg','公','动物年龄1','优','已接种','动物描述1','已领养','团队名称1',1,1,'2025-09-26 09:59:22',1,0,1),(2,'2025-09-26 01:59:22','动物编号2','德国牧羊犬','德国牧羊犬','upload/liulangdongwu_德国牧羊犬1.jpg,upload/liulangdongwu_德国牧羊犬2.jpg,upload/liulangdongwu_德国牧羊犬3.jpg','公','动物年龄2','优','已接种','动物描述2','已领养','团队名称2',2,2,'2025-09-26 09:59:22',2,0,2),(3,'2025-09-26 01:59:22','动物编号3','巴哥犬','巴哥犬','upload/liulangdongwu_巴哥犬1.jpg,upload/liulangdongwu_巴哥犬2.jpg,upload/liulangdongwu_巴哥犬3.jpg','公','动物年龄3','优','已接种','动物描述3','已领养','团队名称3',3,3,'2025-09-26 09:59:22',3,0,3),(4,'2025-09-26 01:59:22','动物编号4','泰迪犬','泰迪犬','upload/liulangdongwu_泰迪犬1.jpg,upload/liulangdongwu_泰迪犬2.jpg,upload/liulangdongwu_泰迪犬3.jpg','公','动物年龄4','优','已接种','动物描述4','已领养','团队名称4',4,4,'2025-09-26 09:59:22',4,0,4),(5,'2025-09-26 01:59:22','动物编号5','金毛寻回犬','金毛寻回犬','upload/liulangdongwu_金毛寻回犬1.jpg,upload/liulangdongwu_金毛寻回犬2.jpg,upload/liulangdongwu_金毛寻回犬3.jpg','公','动物年龄5','优','已接种','动物描述5','已领养','团队名称5',5,5,'2025-09-26 09:59:22',5,0,5),(6,'2025-09-26 01:59:22','动物编号6','吉娃娃','吉娃娃','upload/liulangdongwu_吉娃娃1.jpg,upload/liulangdongwu_吉娃娃2.jpg,upload/liulangdongwu_吉娃娃3.jpg','公','动物年龄6','优','已接种','动物描述6','已领养','团队名称6',6,6,'2025-09-26 09:59:22',6,0,6),(7,'2025-09-26 01:59:22','动物编号7','拉布拉多犬','拉布拉多犬','upload/liulangdongwu_拉布拉多犬1.jpg,upload/liulangdongwu_拉布拉多犬2.jpg,upload/liulangdongwu_拉布拉多犬3.jpg','公','动物年龄7','优','已接种','动物描述7','已领养','团队名称7',7,7,'2025-09-26 09:59:22',7,0,7),(8,'2025-09-26 01:59:22','动物编号8','哈士奇','哈士奇','upload/liulangdongwu_哈士奇1.jpg,upload/liulangdongwu_哈士奇2.jpg,upload/liulangdongwu_哈士奇3.jpg','公','动物年龄8','优','已接种','动物描述8','已领养','团队名称8',8,8,'2025-09-26 11:11:03',9,0,8),(9,'2025-09-26 03:11:57','22','才才','金毛寻回犬','upload/1758856300446_979.jpg','公','2','良','已接种','<p>发布动物信息，用户端可查看进行翎养</p>','已领养','团队名称8',0,0,'2025-09-26 11:12:24',2,0,0);
/*!40000 ALTER TABLE `liulangdongwu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mujizijin`
--

DROP TABLE IF EXISTS `mujizijin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mujizijin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `jiuzhuxiangmu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '救助项目',
  `xiangmufenlei` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '项目分类',
  `fengmian` longtext COLLATE utf8mb4_unicode_ci COMMENT '封面',
  `juanzengjine` double NOT NULL COMMENT '募集金额',
  `mujixiangqing` longtext COLLATE utf8mb4_unicode_ci COMMENT '募集详情',
  `fabushijian` date DEFAULT NULL COMMENT '发布时间',
  `tuanduimingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '团队名称',
  `storeupnum` int(11) DEFAULT '0' COMMENT '收藏数',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='募集资金';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mujizijin`
--

LOCK TABLES `mujizijin` WRITE;
/*!40000 ALTER TABLE `mujizijin` DISABLE KEYS */;
INSERT INTO `mujizijin` VALUES (1,'2025-09-26 01:59:22','救助项目1','项目分类1','upload/mujizijin_fengmian1.jpg,upload/mujizijin_fengmian2.jpg,upload/mujizijin_fengmian3.jpg',1,'募集详情1','2025-09-26','团队名称1',1),(2,'2025-09-26 01:59:22','救助项目2','项目分类2','upload/mujizijin_fengmian2.jpg,upload/mujizijin_fengmian3.jpg,upload/mujizijin_fengmian4.jpg',2,'募集详情2','2025-09-26','团队名称2',2),(3,'2025-09-26 01:59:22','救助项目3','项目分类3','upload/mujizijin_fengmian3.jpg,upload/mujizijin_fengmian4.jpg,upload/mujizijin_fengmian5.jpg',3,'募集详情3','2025-09-26','团队名称3',3),(4,'2025-09-26 01:59:22','救助项目4','项目分类4','upload/mujizijin_fengmian4.jpg,upload/mujizijin_fengmian5.jpg,upload/mujizijin_fengmian6.jpg',4,'募集详情4','2025-09-26','团队名称4',4),(5,'2025-09-26 01:59:22','救助项目5','项目分类5','upload/mujizijin_fengmian5.jpg,upload/mujizijin_fengmian6.jpg,upload/mujizijin_fengmian7.jpg',5,'募集详情5','2025-09-26','团队名称5',6),(6,'2025-09-26 01:59:22','救助项目6','项目分类6','upload/mujizijin_fengmian6.jpg,upload/mujizijin_fengmian7.jpg,upload/mujizijin_fengmian8.jpg',6,'募集详情6','2025-09-26','团队名称6',6),(7,'2025-09-26 01:59:22','救助项目7','项目分类7','upload/mujizijin_fengmian7.jpg,upload/mujizijin_fengmian8.jpg,upload/mujizijin_fengmian1.jpg',7,'募集详情7','2025-09-26','团队名称7',7),(8,'2025-09-26 01:59:22','救助项目8','项目分类8','upload/mujizijin_fengmian8.jpg,upload/mujizijin_fengmian1.jpg,upload/mujizijin_fengmian2.jpg',1119,'募集详情8','2025-09-26','团队名称8',8);
/*!40000 ALTER TABLE `mujizijin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `renwuzhixing`
--

DROP TABLE IF EXISTS `renwuzhixing`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `renwuzhixing` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `renwumingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务名称',
  `zhixingshijian` datetime DEFAULT NULL COMMENT '执行时间',
  `zhiyuanzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿账号',
  `zhiyuanxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿姓名',
  `weizhi` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '位置',
  `chongwumingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '宠物名称',
  `jiankangzhuangkuang` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '健康状况',
  `jifen` int(11) DEFAULT NULL COMMENT '积分',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务执行';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `renwuzhixing`
--

LOCK TABLES `renwuzhixing` WRITE;
/*!40000 ALTER TABLE `renwuzhixing` DISABLE KEYS */;
INSERT INTO `renwuzhixing` VALUES (9,'2025-09-26 03:16:58','任务','2025-09-26 11:16:45','22','林梦琪','执行任务','才才','良好',10);
/*!40000 ALTER TABLE `renwuzhixing` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `storeup`
--

DROP TABLE IF EXISTS `storeup`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `storeup` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `userid` bigint(20) NOT NULL COMMENT '用户id',
  `refid` bigint(20) DEFAULT NULL COMMENT '商品id',
  `tablename` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '表名',
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '名称',
  `picture` longtext COLLATE utf8mb4_unicode_ci COMMENT '图片',
  `type` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT '1' COMMENT '类型',
  `inteltype` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '推荐类型',
  `remark` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `storeup`
--

LOCK TABLES `storeup` WRITE;
/*!40000 ALTER TABLE `storeup` DISABLE KEYS */;
INSERT INTO `storeup` VALUES (1,'2025-09-26 03:10:07',1758856187354,1,'jifenlipin','索尼WH-1000XM5','upload/jifenlipin_索尼WH-1000XM51.jpg','1',NULL,NULL),(2,'2025-09-26 03:10:18',1758856187354,5,'mujizijin','救助项目5','upload/mujizijin_fengmian5.jpg','1',NULL,NULL);
/*!40000 ALTER TABLE `storeup` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `syslog`
--

DROP TABLE IF EXISTS `syslog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `syslog` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `username` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `operation` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户操作',
  `method` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '请求方法',
  `params` longtext COLLATE utf8mb4_unicode_ci COMMENT '请求参数',
  `time` bigint(20) DEFAULT NULL COMMENT '请求时长(毫秒)',
  `ip` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'IP地址',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统日志';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `syslog`
--

LOCK TABLES `syslog` WRITE;
/*!40000 ALTER TABLE `syslog` DISABLE KEYS */;
/*!40000 ALTER TABLE `syslog` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `systemnotice`
--

DROP TABLE IF EXISTS `systemnotice`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `systemnotice` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统公告';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `systemnotice`
--

LOCK TABLES `systemnotice` WRITE;
/*!40000 ALTER TABLE `systemnotice` DISABLE KEYS */;
INSERT INTO `systemnotice` VALUES (1,'2025-09-26 01:59:22','这是系统公告');
/*!40000 ALTER TABLE `systemnotice` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `token`
--

DROP TABLE IF EXISTS `token`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `token` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `userid` bigint(20) NOT NULL COMMENT '用户id',
  `username` varchar(100) NOT NULL COMMENT '用户名',
  `tablename` varchar(100) DEFAULT NULL COMMENT '表名',
  `role` varchar(100) DEFAULT NULL COMMENT '角色',
  `token` varchar(200) NOT NULL COMMENT '密码',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '新增时间',
  `expiratedtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '过期时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8 COMMENT='token表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `token`
--

LOCK TABLES `token` WRITE;
/*!40000 ALTER TABLE `token` DISABLE KEYS */;
INSERT INTO `token` VALUES (1,1758856187354,'11','yonghu','用户','vljrzmpng6k146z154sacotx9xtd5cb4','2025-09-26 03:09:56','2025-09-26 04:14:42'),(2,38,'团队名称8','jiuzhutuandui','救助团队','vub9flynn2cqyrs8155os5o9cy04h0kr','2025-09-26 03:11:25','2025-09-26 04:13:21'),(3,1,'admin','users','管理员','ewxi3znni16f8gcuifrgmf7q8otvsfqh','2025-09-26 03:12:35','2025-09-26 04:17:40'),(4,28,'22','zhiyuanzhe','志愿者','kn47pgzvggh3vzm1rhe4weqhhpjq7fsq','2025-09-26 03:16:00','2025-09-26 04:16:01');
/*!40000 ALTER TABLE `token` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(100) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `image` varchar(200) DEFAULT NULL COMMENT '头像',
  `role` varchar(100) DEFAULT '管理员' COMMENT '角色',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '新增时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8 COMMENT='管理员表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin','upload/image1.jpg','管理员','2025-09-26 01:59:22');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `yonghu`
--

DROP TABLE IF EXISTS `yonghu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `yonghu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `yonghuzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户账号',
  `mima` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
  `yonghuxingming` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户姓名',
  `touxiang` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `xingbie` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '性别',
  `nianling` int(11) DEFAULT NULL COMMENT '年龄',
  `shoujihaoma` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号码',
  PRIMARY KEY (`id`),
  UNIQUE KEY `yonghuzhanghao` (`yonghuzhanghao`)
) ENGINE=InnoDB AUTO_INCREMENT=1758856187355 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `yonghu`
--

LOCK TABLES `yonghu` WRITE;
/*!40000 ALTER TABLE `yonghu` DISABLE KEYS */;
INSERT INTO `yonghu` VALUES (11,'2025-09-26 01:59:21','112','ED5wLgc3Mnw=','陈浩然','upload/yonghu_touxiang1.jpg','男',1,'13823888881'),(12,'2025-09-26 01:59:21','128','ED5wLgc3Mnw=','韩雨桐','upload/yonghu_touxiang2.jpg','男',2,'13823888882'),(13,'2025-09-26 01:59:21','115','ED5wLgc3Mnw=','徐梦琪','upload/yonghu_touxiang3.jpg','男',3,'13823888883'),(14,'2025-09-26 01:59:21','123','ED5wLgc3Mnw=','胡皓轩','upload/yonghu_touxiang4.jpg','男',4,'13823888884'),(15,'2025-09-26 01:59:21','129','ED5wLgc3Mnw=','冯子轩','upload/yonghu_touxiang5.jpg','男',5,'13823888885'),(16,'2025-09-26 01:59:21','111','ED5wLgc3Mnw=','梁美丽','upload/yonghu_touxiang6.jpg','男',6,'13823888886'),(17,'2025-09-26 01:59:21','117','ED5wLgc3Mnw=','高雨欣','upload/yonghu_touxiang7.jpg','男',7,'13823888887'),(18,'2025-09-26 01:59:21','113','ED5wLgc3Mnw=','赵思雨','upload/yonghu_touxiang8.jpg','男',8,'13823888888'),(1758856187354,'2025-09-26 03:09:47','11','wm+t6Z4idl0=','王子','upload/1758856184745_501.jpg','男',22,'13524115211');
/*!40000 ALTER TABLE `yonghu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zhiyuanhuodong`
--

DROP TABLE IF EXISTS `zhiyuanhuodong`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `zhiyuanhuodong` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `huodongmingcheng` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '活动名称',
  `huodongtupian` longtext COLLATE utf8mb4_unicode_ci COMMENT '活动图片',
  `huodongshijian` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '活动时间',
  `huodongdidian` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '活动地点',
  `huodongneirong` longtext COLLATE utf8mb4_unicode_ci COMMENT '活动内容',
  `faburiqi` datetime DEFAULT NULL COMMENT '发布日期',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='志愿活动';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zhiyuanhuodong`
--

LOCK TABLES `zhiyuanhuodong` WRITE;
/*!40000 ALTER TABLE `zhiyuanhuodong` DISABLE KEYS */;
INSERT INTO `zhiyuanhuodong` VALUES (1,'2025-09-26 01:59:22','活动名称1','upload/zhiyuanhuodong_huodongtupian1.jpg,upload/zhiyuanhuodong_huodongtupian2.jpg,upload/zhiyuanhuodong_huodongtupian3.jpg','活动时间1','活动地点1','活动内容1','2025-09-26 09:59:22'),(2,'2025-09-26 01:59:22','活动名称2','upload/zhiyuanhuodong_huodongtupian2.jpg,upload/zhiyuanhuodong_huodongtupian3.jpg,upload/zhiyuanhuodong_huodongtupian4.jpg','活动时间2','活动地点2','活动内容2','2025-09-26 09:59:22'),(3,'2025-09-26 01:59:22','活动名称3','upload/zhiyuanhuodong_huodongtupian3.jpg,upload/zhiyuanhuodong_huodongtupian4.jpg,upload/zhiyuanhuodong_huodongtupian5.jpg','活动时间3','活动地点3','活动内容3','2025-09-26 09:59:22'),(4,'2025-09-26 01:59:22','活动名称4','upload/zhiyuanhuodong_huodongtupian4.jpg,upload/zhiyuanhuodong_huodongtupian5.jpg,upload/zhiyuanhuodong_huodongtupian6.jpg','活动时间4','活动地点4','活动内容4','2025-09-26 09:59:22'),(5,'2025-09-26 01:59:22','活动名称5','upload/zhiyuanhuodong_huodongtupian5.jpg,upload/zhiyuanhuodong_huodongtupian6.jpg,upload/zhiyuanhuodong_huodongtupian7.jpg','活动时间5','活动地点5','活动内容5','2025-09-26 09:59:22'),(6,'2025-09-26 01:59:22','活动名称6','upload/zhiyuanhuodong_huodongtupian6.jpg,upload/zhiyuanhuodong_huodongtupian7.jpg,upload/zhiyuanhuodong_huodongtupian8.jpg','活动时间6','活动地点6','活动内容6','2025-09-26 09:59:22'),(7,'2025-09-26 01:59:22','活动名称7','upload/zhiyuanhuodong_huodongtupian7.jpg,upload/zhiyuanhuodong_huodongtupian8.jpg,upload/zhiyuanhuodong_huodongtupian1.jpg','活动时间7','活动地点7','活动内容7','2025-09-26 09:59:22'),(8,'2025-09-26 01:59:22','活动名称8','upload/zhiyuanhuodong_huodongtupian8.jpg,upload/zhiyuanhuodong_huodongtupian1.jpg,upload/zhiyuanhuodong_huodongtupian2.jpg','活动时间8','活动地点8','活动内容8','2025-09-26 09:59:22');
/*!40000 ALTER TABLE `zhiyuanhuodong` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zhiyuanrenwu`
--

DROP TABLE IF EXISTS `zhiyuanrenwu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `zhiyuanrenwu` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `renwumingcheng` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务名称',
  `renwudizhi` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务地址',
  `jinjidu` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '紧急度',
  `renwuzhuangtai` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务状态',
  `fabushijian` datetime DEFAULT NULL COMMENT '发布时间',
  `renwumiaoshu` longtext COLLATE utf8mb4_unicode_ci COMMENT '任务描述',
  `renwutupian` longtext COLLATE utf8mb4_unicode_ci COMMENT '任务图片',
  `zhiyuanzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿账号',
  `zhiyuanxingming` varchar(16) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '志愿姓名',
  `jifen` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '积分',
  `reversetime` datetime DEFAULT NULL COMMENT '倒计结束时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='志愿任务';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zhiyuanrenwu`
--

LOCK TABLES `zhiyuanrenwu` WRITE;
/*!40000 ALTER TABLE `zhiyuanrenwu` DISABLE KEYS */;
INSERT INTO `zhiyuanrenwu` VALUES (9,'2025-09-26 03:16:37','任务','地址','紧急','已完成','2025-09-26 11:16:16','<p>安排任务</p>','upload/1758856590677_754.jpg','22','林梦琪','10','2025-09-27 00:00:00');
/*!40000 ALTER TABLE `zhiyuanrenwu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zhiyuanzhe`
--

DROP TABLE IF EXISTS `zhiyuanzhe`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `zhiyuanzhe` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键',
  `addtime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `zhiyuanzhanghao` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '志愿账号',
  `mima` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
  `zhiyuanxingming` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '志愿姓名',
  `touxiang` longtext COLLATE utf8mb4_unicode_ci COMMENT '头像',
  `xingbie` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '性别',
  `lianxifangshi` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系方式',
  `jifen` int(11) DEFAULT NULL COMMENT '积分',
  `status` int(11) DEFAULT '0' COMMENT '状态',
  PRIMARY KEY (`id`),
  UNIQUE KEY `zhiyuanzhanghao` (`zhiyuanzhanghao`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='志愿者';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zhiyuanzhe`
--

LOCK TABLES `zhiyuanzhe` WRITE;
/*!40000 ALTER TABLE `zhiyuanzhe` DISABLE KEYS */;
INSERT INTO `zhiyuanzhe` VALUES (21,'2025-09-26 01:59:21','1137','ED5wLgc3Mnw=','罗子墨','upload/zhiyuanzhe_touxiang1.jpg','男','13823888881',1,0),(22,'2025-09-26 01:59:21','1136','ED5wLgc3Mnw=','何佳怡','upload/zhiyuanzhe_touxiang2.jpg','男','13823888882',2,0),(23,'2025-09-26 01:59:21','1132','ED5wLgc3Mnw=','孙皓轩','upload/zhiyuanzhe_touxiang3.jpg','男','13823888883',3,0),(24,'2025-09-26 01:59:21','1138','ED5wLgc3Mnw=','谢雨桐','upload/zhiyuanzhe_touxiang4.jpg','男','13823888884',4,0),(25,'2025-09-26 01:59:21','1135','ED5wLgc3Mnw=','郭梓涵','upload/zhiyuanzhe_touxiang5.jpg','男','13823888885',5,0),(26,'2025-09-26 01:59:21','1124','ED5wLgc3Mnw=','赵雨桐','upload/zhiyuanzhe_touxiang6.jpg','男','13823888886',6,0),(27,'2025-09-26 01:59:21','1123','ED5wLgc3Mnw=','陈宇恒','upload/zhiyuanzhe_touxiang7.jpg','男','13823888887',7,0),(28,'2025-09-26 01:59:21','22','lzUtw/qgmhY=','林梦琪','upload/zhiyuanzhe_touxiang8.jpg','男','13823888888',0,0);
/*!40000 ALTER TABLE `zhiyuanzhe` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-26 11:18:45
