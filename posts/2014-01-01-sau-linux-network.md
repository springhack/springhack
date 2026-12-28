---
layout: post
filename: sau-linux-network
title: 沈航的 Linux 上网记录
categories:
- code
description: 当年在校园里用 Ubuntu 和虚拟机联网的经历。
estimated_date: '2014'
legacy_source: previous/more_old_posts/125641.html
---
众所周知，Linux操作系统的锐捷认证是一个老大难问题。

Po主在沈阳航空航天大学，截至发布这篇文章，锐捷的版本是5.0.1，DHCP认证方式是认证后，禁止多网卡，没有小锐WiFi，基本上左右能开的限制都开了（靠，迅雷、LOL也就算了，草拟马的QQ你也限速！Shit～！～！）。而且，截至现在没有比较完美的WiFi共享方案。

Po主是搞软件工程的，所以平时WIndows 8.1下装了个Virtual Box，用NAT网络地址转换的方式联网，比较好的解决了WiFi的问题（各位新技能Get了没～！～！）。

下面说Ubuntu的联网，需要满足：

1.学校的锐捷开启了Web认证，沈航是开启了，目前大部分学校都开启了。

2.会玩虚拟机。

步骤：（DHCP能够获取到IP可以粘接第三步，呵呵 ...）

1.很简单，桥接给Virtual Box，里面最小化安装了个Windows XP，目的是实现认证的过程（）。

2.启动虚拟机里的锐捷，认证一个校内帐号。因为Linux的机制问题，虚拟机通过桥接联网后，主机也就有了IP，此时就可以访问Web认证页面进行认证了。

3.打开Ubuntu的浏览器，随意打开一个网页，跳转到Web认证界面。好了，下面的不用我教你了吧。

提示：

1.因为会经常掉线，大部分原因是虚拟机的MAC地址配置的不好，所以不要使用占网络很大的程序（LOL, Dota 2， etc ...）。

2.其实是利用了WiFi专用的Web认证方式。虚拟机只是为了获得IP，部分学校的DHCP很完善就不必了，沈航的DHCP认证方式是认证后，动态IP。
