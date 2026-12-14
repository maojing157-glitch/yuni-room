# Contributing · 参与开发

[Report an issue](https://github.com/maojing157-glitch/yuni-room/issues) in Chinese or English. Include your browser, operating system, screen size, rendering mode, steps to reproduce, and expected and actual behavior. Use fictional entries. Crop personal details out of screenshots and logs.

欢迎用中文或英文反馈问题。请附上浏览器、系统、屏幕尺寸、全景或 3D 模式、复现步骤、预期与实际效果。请使用虚构日记，截图和日志中请遮去个人信息。

## Local checks · 本机检查

Run these commands from the repository root. Use Node.js 22 or later and Python 3.7 or later. No package installation is needed.

```sh
node --test
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the local room](http://127.0.0.1:8080/). The tests exercise storage, geometry, audio scheduling, render sizing and static references. They run without a GPU. Check the affected interactions in a browser before opening a pull request.

| Check | Expected result |
| --- | --- |
| On a narrow screen, pan to both ends and return home | All four panels remain reachable from the bottom navigation. |
| Toggle night, enter 3D, then return to the panorama | Lighting follows the selected mode. Furniture opens the same panels in both views. |
| Try 3D without WebGL 2 | A notice appears and the panorama stays usable. |
| Save “Snow”, reload and search for “snow” | The entry appears. Edit it, then delete it and verify that other entries remain. |
| Open one entry in two tabs, change it in the first, then save a different edit in the second | The second save reports a conflict and keeps the draft available to copy. |
| Start the melody and close the panel | Notes already sounding fade out. No new notes start. |

自动测试不需要显卡。提交前请在浏览器里复查受影响的路径，尤其是窄屏导航、日夜切换、WebGL 2 不可用时的回退、日记跨标签页冲突和钢琴关闭后的音符停止。实时模型与预渲染全景需要分别检查。

## Pull requests · 提交改动

Keep the change focused, explain how you tested it and add a regression test when practical. For visual changes include the viewport size and before/after screenshots. Document the source and license of any new assets. Do not commit secrets, browser exports or real journal data.

每次提交围绕一个问题，说明验证方法，修复缺陷时尽量补上回归测试。视觉改动请附尺寸和前后截图。新增素材请标注来源及许可，不要提交密钥、浏览器导出文件或真实日记。
