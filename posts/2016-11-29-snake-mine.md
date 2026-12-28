---
layout: post
filename: snake-mine
title: SnakeMine，一个给手机玩的小游戏
categories:
- game
description: 用 JavaScript 写游戏，再套上 Android 外壳。
estimated_date: '2016-11-29'
legacy_source: previous/more_old_posts/164749.html
---
先上个图－－

![SnakeMine，一个给手机玩的小游戏 · 1](/uploads/archive-snake-mine-1.jpg)

别问我咋想的，我也不知道我咋想的，虐心玩？游戏玩法不说了－－

呐呐，js写的，手机浏览器访问，建议用Android封装一下如上图那种－－

代码大概酱紫：

```java
package com.springhack.snakemine;

import android.support.v7.app.AppCompatActivity;
import android.os.Bundle;
import android.webkit.WebView;

public class MainActivity extends AppCompatActivity {

    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        web = (WebView)findViewById(R.id.web);
        web.getSettings().setJavaScriptEnabled(true);
        web.loadUrl("http://snake.dosk.win/");

    }
}
```

Github了，应该还有bug不过不准备虐心改它了－－

传送门：[https://github.com/springhack/SnakeMine](https://github.com/springhack/SnakeMine)

啊咧，吃饭去－－
