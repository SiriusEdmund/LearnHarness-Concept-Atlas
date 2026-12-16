// A sample lesson, independent of any local records.
const view={title:'工业视觉',transcript:[{role:'assistant',parts:[{type:'text',text:
 'CNN 通过卷积获得特征图，常用池化进行下采样。ResNet 和 U-Net 如何利用跳跃连接？为什么一个做残差相加，一个做通道拼接？用 PatchCore 和 PaDiM 比较两种正常建模方式。还可以研究图像分类、目标检测、图像分割，以及前向计算、卷积核、点积、ReLU 激活函数、链式法则、反向传播、梯度下降和参数误差。'
}]}]}
view.transcript.push({role:'assistant',parts:[{type:'text',text:[
 '```mermaid','graph TD',
 '  S["下采样"] -->|可用步幅大于 1 的| P["池化"]',
 '  %% atlas-type S P | 实现',
 '  %% atlas-case S | 正例 | 特征图缩小 | 4 × 4 变为 2 × 2 | 空间边长减半，保留四个位置。',
 '  %% atlas-case P | 正例 | 特征图缩小 | 2 × 2 最大池化，步幅 2 | 在不补边的 4 × 4 输入上，每个窗口保留最大值。',
 '  %% atlas-case S | 反例 | 特征图缩小 | 3 × 3 最大池化，步幅 1，填充 1 | 输入输出都是 4 × 4。做了池化，空间尺寸仍然相同。',
 '```'
].join('\n')}]})
const businessLesson={transcript:[{role:'assistant',parts:[{type:'text',text:[
 '业务能力描述组织为了达成业务结果能做什么。',
 '```mermaid','graph TD',
 'A["能力类"] -->|包含| B["能力组"]',
 'B -->|包含| C["业务能力"]',
 'C -->|服务于| D["业务结果"]',
 '%% atlas-case A | 正例 | 门店补货 | 供应链管理 | 这个业务领域汇集多个能力组。',
 '%% atlas-case B | 正例 | 门店补货 | 库存管理 | 它聚合库存监测和补货决策等能力。',
 '%% atlas-case C | 正例 | 门店补货 | 补货决策 | 门店能根据库存和需求决定补货量。',
 '%% atlas-case C | 反例 | 门店补货 | 每晚发送库存表 | 发送表格是操作，不能据此推断门店具备补货决策能力。',
 '%% atlas-case D | 正例 | 门店补货 | 缺货率降低 | 这是门店可以衡量的结果。',
 '```'
].join('\n')}]}]}
