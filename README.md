# 予你 · 雪光客厅

[English](README.en.md) · [进入房间](https://yuni-snow-salon.maojing157.chatgpt.site/) · [版本记录](CHANGELOG.md) · [参与开发](CONTRIBUTING.md)

在书桌写下一句话，过几天再到书柜里找回它。予你把日记、检索、对话和一架可演奏的钢琴放进同一个网页。整个房间可以部署在静态服务器上，无需账号、API 密钥或构建工具。

[![日光下的客厅全景，从书柜和沙发一直延伸到书桌与钢琴](dist/salon.webp)](https://yuni-snow-salon.maojing157.chatgpt.site/)

## 逛一圈

1. 拖动画面、滚动滚轮或按左右方向键。点沙发，选「把灯调暗一点」，再选「给我一个日记灵感」。对话使用本地预设选项。
2. 选「去书桌写下来」，输入「窗外的雪」，点「存入书柜」。在「记忆」里搜「雪」，点开结果即可编辑或删除。底部导航也能直达各处。
3. 打开「钢琴」，试听《落雪》，或用 **A S D F G H J K** 弹白键。13 个琴键覆盖 C4 到 C5，声音由 Web Audio 实时合成。
4. 点右上角的 **3D** 进入 Three.js 场景。点「全景」切回。浏览器无法启动 WebGL 2 时，四个入口在全景下仍然可用。

<details>
<summary>查看夜景全景</summary>

![夜幕下的同一间客厅](dist/night.webp)
</details>

## 本机运行

在解压后的项目根目录运行以下命令，需要 Python 3.7 或更新版本。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

打开 [本机客厅](http://127.0.0.1:8080/)。直接双击 HTML 文件会影响模块加载。线上部署只需将 `dist/` 作为静态站点根目录并开启 HTTPS。请保留项目与第三方许可声明。在线演示额外提供源码下载按钮。

## 数据保存在哪里

每篇日记单独保存在当前站点的浏览器 `localStorage` 中，内容为明文。草稿只在当前页面中暂存。刷新会丢失草稿，清除站点数据或结束无痕会话可能删除已保存的日记。换浏览器、域名或端口不会自动迁移数据。使用同一浏览器配置的人可以看到这些内容，请只用示例文字体验。

这个版本没有远程聊天、通话或云端同步接口。托管服务仍可能记录普通访问日志。

## 开发索引

| 要改什么 | 从这里开始 |
| --- | --- |
| 入口位置、导航、日夜切换 | [app.js](dist/app.js) 与 [pages.js](dist/pages.js) |
| 实时相机、拾取与家具 | [space.js](dist/space.js)、[models](dist/models) 与 [batch.js](dist/batch.js) |
| 灯光、渲染分辨率 | [lighting.js](dist/lighting.js) 与 [resolution.js](dist/resolution.js) |
| 日记读写与搜索、琴音 | [journal.js](dist/journal.js) 与 [keys.js](dist/keys.js) |

日夜全景是两张预渲染的 5120 × 1280 WebP。修改实时模型后，全景不会自动更新。两种模式共享交互页面，热点位置分别计算。用 Node.js 22 或更新版本运行 `node --test`。具体检查步骤见[贡献指南](CONTRIBUTING.md)。

## 许可与品牌

[MIT 许可](LICENSE)覆盖本公开仓库中的全部自有代码、文档及日夜全景素材。予你、Yuni 名称与标识的品牌权利保留，MIT 许可不授予商标权或官方背书。

第三方组件保留原许可，包括 [Three.js r160 · MIT](dist/vendor/THREE-LICENSE.txt) 和 [Pinyon Script · SIL OFL 1.1](dist/type/Pinyon-LICENSE.txt)。
