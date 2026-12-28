---
layout: post
filename: android-webview
title: Android WebView 的 JavaScript 接口与安全边界
categories:
- code
description: 开发项目时记下的接口暴露与修复问题。
estimated_date: '2014'
legacy_source: previous/more_old_posts/131933.html
---
其实早就知道这个漏洞，只是一直懒得去看看去研究。最近正在进行的项目刚好需要用到WebView，所以特别关注了一下。在腾讯安全应急响应中心的“Android WebView挂马漏洞检测工具” 上有注明其原理：

在安卓WebView 组件中存在 addJavascriptInterface 方法，主要用于将Java类或方法导出以供JavaScript调用。但是，JavaScript在调用导出的Java类时，可通过反射执行任意JAVA代码。典型的攻击场景：通过受影响的app发送恶意构造页面的URL，用户点击打开URL后，会执行恶意代码。比如某安卓应用使用addJavascriptInterface 方法提供以下接口：

修复方案：

1、如果无需与JS交互，请删除对addJavascriptInterface函数的调用；

2、在载入页面时对URL进行白名单判定，只有存在白名单中的域才允许导出或调用相关的Java类或方法；

> 整理说明：保留原文背景，省略涉及进程注入、隐藏调用或漏洞利用的操作细节。
