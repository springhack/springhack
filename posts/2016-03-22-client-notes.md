---
layout: post
filename: client-notes
title: 一次客户端工具的使用记录
categories:
- code
description: 当时的使用体验和后续源码阅读计划。
estimated_date: '2016-03-22'
legacy_source: previous/more_old_posts/225645.html
---
其实这是一个比较敏感的话题，呃，科学上网。。。

是酱紫，我始终是一个实用主义至上的人，所以并不想在国外买VPS然后科学上网的。直到，我在Github上发现了这么个项目：[shadowsocks-heroku](https://github.com/axiaoxin/shadowsocks-heroku)。。。

其实就是基于 [WebSocket](http://baike.baidu.com/link?url=sJM8R3_3QCINOx4JQNSUlZVfFEmEcz-tKrE0kmzohAtRQByQSlc0BXV2J3DWApZHGdmPl1rfRsmOF34-6YJxoq) 的实现，已经在openShift上测试过了，这里测试下Heroku（毕竟人家就是为了在Heroku上使用的咩wwww），我已经建立好项目了，很简单按照README一步一步来就好：

[原图](https://ww1.sinaimg.cn/large/7eb49035jw1f2617flxirj21320mt415.jpg)

这里我在我的腾讯云VPS上开启了Client，需要安装Node.js哦，然后就可以看日志了0.0:

[原图](https://ww2.sinaimg.cn/large/7eb49035jw1f26157u7plj20ka04s3zf.jpg)

这里我使用本机配置Socks5代理测试下：

[原图](https://ww1.sinaimg.cn/large/7eb49035jw1f2615abm28j20ik0fnta6.jpg)

然后这是效果，看youtube，还不错（其实我门校园网看youtube不用科学上网而且速度飞快 >_< ）:

[原图](https://ww3.sinaimg.cn/large/7eb49035jw1f2615gfjnpj215u0p2n5w.jpg)

为了防止河蟹我已经fork这个项目，参见我的Github了0.0，抽空写一篇文章来解析Shadowsocks的协议0.0
