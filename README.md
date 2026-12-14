# 予你 · 雪光客厅

Yuni Snow Salon v0.1.0 is a browser-based room and local journal built with Three.js and native JavaScript modules.

左右拖动、滚轮或方向键都能在房间里移动。点上方月亮切换夜景，点 3D 开启实时渲染。默认加载 5120 × 1280 全景，不支持 WebGL 2 的浏览器仍可使用四个交互入口。

| 入口 | 实际功能 |
| --- | --- |
| 沙发 | 体验预设对话、切换灯光、进入书桌或钢琴 |
| 书桌 | 新建、编辑或删除一篇本地日记 |
| 书柜 | 按更新时间浏览，搜索日记正文 |
| 钢琴 | 13 个琴键和原创短曲《落雪》，可用 A S D F G H J K 演奏白键 |

## 在本机运行

解压后，在包含本文件的目录执行以下命令，无需安装前端依赖。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

浏览器打开 http://127.0.0.1:8080/ 。请通过本机服务器或 HTTPS 访问，直接双击文件无法加载模块。托管时只需发布 dist 目录。源码包自身省略了网页里的下载按钮。

## 数据边界

浏览器以明文将日记保存在当前站点的 localStorage 中，不会同步到服务器。清除网站数据或关闭无痕窗口可能导致数据丢失。使用同一浏览器配置的人也能读取这些日记。请勿在演示环境保存敏感信息。

程序无账号系统、真实聊天、通话或远程记忆接口。所有对话均为本地选项。站点托管服务仍可能记录普通页面访问。

## 开发

- dist/app.js 处理热点、漫游、日夜状态和模式切换。
- dist/space.js 和 dist/models/ 负责实时相机、拾取和程序化家具模型。全景图为预渲染资源，改动模型后需自行更新全景。
- dist/pages.js 处理对话、日记、检索和钢琴界面。
- dist/journal.js 独立管理本机数据。使用 Node.js 22 或更新版本运行 node --test tests/*.test.js 检查保存、检索、冲突和存储异常。
- dist/keys.js 使用 Web Audio 合成琴音。

## 第三方组件

Three.js r160 遵循 MIT 许可，见 dist/vendor/THREE-LICENSE.txt。Pinyon Script 字体遵循 SIL OFL 1.1，见 dist/type/Pinyon-LICENSE.txt。该体验版提供源码供查看与本机试用，项目自身暂未另行授予开源许可。
