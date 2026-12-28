---
layout: post
filename: zigbee-uart
title: Webee Zigbee 开发板的串口通信驱动
categories:
- code
description: CC2530 上的串口初始化、收发与中断。
estimated_date: 2013-12
legacy_source: previous/more_old_posts/145846.html
---
```c
/**************************************
Webee Zigbee 开发板
串口通信驱动
波特率：115200bps
**************************************/
#include <ioCC2530.h>
#include <string.h>
#define uint unsigned int
#define uchar unsigned char
//函数声明
void Delayms(uint xms); //延时函数
void InitUart();              //初始化串口
void Uart_Send(char *Data,int len);
int  Uart_Receive();
char Rxdata[100];
uchar Rxlen = 0;
void Delayms(uint xms)
{
 uint i,j;
 for(i=xms;i>0;i--)
   for(j=587;j>0;j--);
}
/****************************************************************
   串口初始化函数
***********************************************************/
void InitUart()
{
    CLKCONCMD &= ~0x40; // 设置系统时钟源为 32MHZ晶振
    while(CLKCONSTA & 0x40);                     // 等待晶振稳定
    CLKCONCMD &= ~0x47;                          // 设置系统主时钟频率为 32MHZ
    PERCFG = 0x00;        //位置1 P0口
    P0SEL = 0x3c;        //P0_2,P0_3,P0_4,P0_5用作串口,第二功能
    P2DIR &= ~0XC0;      //P0 优先作为UART0 ，优先级
    U0CSR |= 0x80;       //UART 方式
    U0GCR |= 11;         //U0GCR与U0BAUD配合
    U0BAUD |= 216;       // 波特率设为115200
    UTX0IF = 0;          //UART0 TX 中断标志初始置位1  （收发时候）
    U0CSR |= 0X40;       //允许接收
    IEN0 |= 0x84;        // 开总中断，接收中断
}
void Uart_Send(char *Data,int len)
{
 U0CSR &= ~0x40;
 {
  int j;
  for(j=0;j<len;j++)
  {
    U0DBUF = *Data++;
    while(UTX0IF == 0);
    UTX0IF = 0;
  }
 }
 U0CSR |= 0x40;
}
int Uart_Receive(char *p)
{
 uint i, a = Rxlen;
 for (i=0;i<Rxlen;++i)
 *(p+i) = Rxdata[i];
 Rxlen = 0;
 return a;
}
#pragma vector = URX0_VECTOR
  __interrupt void UART0_ISR(void)
 {
  URX0IF = 0;    // 清中断标志
  Rxdata[Rxlen++] = U0DBUF;
 }
```
