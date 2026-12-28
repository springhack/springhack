---
layout: post
filename: boot2env-update
title: React 脚手架更新
categories:
- code
description: 更新热加载配置和脚手架用法。
legacy_source: previous/old_posts/2017-04-18-boot2env-update.md
---
## 这是一个非常让我懊恼的更新

因为本身 react-hot-loader 的版本其实已经到 3 了但是默认情况下装的还是 1.3.1 ，我也一直没有注意到这件事情，所以在某个版本的 React 更新之后，我的脚手架跪了 ==

但是在我那天进行调整的时候我发现根本没办法调整好，于是我只能暂且搁置

## Now

终于是改出来了，现在可以用了，只不过比原来多了一个文件，但是用起来没什么区别。

还是熟悉的 coder 命令，还是一样的热更新 ==

建议尝试，下面是日常的代码区 =。=

## Code

```text
┌─[springhack@localhost]─[~/Documents/Codes]
└──╼ $coder -h

 Usage: coder [options]

 Options:

 -h, --help          output usage information
 -V, --version       output the version number
 -t, --type <value>  What to create: project, component, vimrc, bashrc
 -f, --file <value>  File to cerate
 -s, --ssr           SSR enable: default value is false
```
