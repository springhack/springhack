---
layout: post
filename: macos-nfs-operation
title: macOS开启nfs给虚拟机环境完整步骤
categories:
- code
description: 从 exports 到挂载命令，让虚拟机用上宿主机的共享目录。
legacy_source: previous/old_posts/2016-12-14-macos-nfs-operation.md
---
其实步骤很简单，但是网上的答案大部分不完整。

编辑 /etc/exports ，格式类似下面，前面是共享路径，后面是映射的用户，可以多条：

```bash
/Users/SpringHack/Public    -mapall=501:20
```

编辑 /etc/nfs.conf ，结尾添加这句：

```bash
nfs.server.mount.require_resv_port = 0
```

三条命令，前两条分别是启用和刷新配置，最后一条是显示配置信息：

```bash
sudo nfsd enable
sudo nfsd update
showmount -e
```

之后在虚拟机下就能连接了：

```bash
mount -t nfs -o rw 10.0.2.2:/Users/SpringHack/Public /opt
```
