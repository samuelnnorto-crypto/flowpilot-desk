# FlowPilot Desk

[Try it live](https://samuelnnorto-crypto.github.io/flowpilot-desk/) · [中文说明](#中文说明)

A duplicate charge, a delayed parcel and an unfamiliar login arrive together. Which can a support agent handle, and which needs escalation?

![FlowPilot Desk preview](docs/preview.png)

## Walkthrough

Start with ticket 2048. Inspect its matching terms and policy, edit the reply and approve it. Open 2051 to see the security rule block approval. Try a new fictional English request or export the review history as JSON.

Six fictional tickets and eight policies demonstrate multinomial naïve Bayes classification and a keyword lookup weighted by inverse document frequency. Each reply uses the selected policy template. Security phrases override routing. No LLM, mail provider or customer system is connected. This tiny corpus is illustrative and cannot be used to infer production accuracy. Unsaved work disappears on reload.

## Run locally

From the project root, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). Run `npm test` with Node 22 or newer. No package installation is required. Inter and IBM Plex Mono licenses are included in `fonts`. This independent portfolio project was created and tested with Codex assistance.

## 中文说明

[在线演示](https://samuelnnorto-crypto.github.io/flowpilot-desk/)

重复扣款、包裹延迟和陌生登录同时出现，客服应该直接处理哪一类，哪一类需要升级？

打开 2048 查看关键词和政策，编辑并批准回复。切换到 2051，疑似账号风险会阻止直接批准。可输入新的虚构英文请求并导出 JSON 审核记录。

六条虚构工单和八条政策演示多项式朴素贝叶斯分类与逆文档频率加权检索。回复由政策模板组成，安全关键词优先。没有接入大模型、邮箱或客户系统。样本不足以推断实际业务准确率，刷新会清空本次修改。

在仓库根目录执行 `python -m http.server 8000 --bind 127.0.0.1`，打开[本地页面](http://127.0.0.1:8000/)。用 Node 22 或更高版本运行 `npm test`，无需安装依赖。字体许可位于 `fonts` 文件夹。个人作品制作与测试使用了 Codex 辅助。
