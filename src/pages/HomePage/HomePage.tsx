import {
  ApiOutlined,
  BgColorsOutlined,
  CheckCircleOutlined,
  DeploymentUnitOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { Card, Col, Row, Space, Tag, Typography } from 'antd'
import { env } from '@/shared/config'
import styles from './HomePage.module.css'

const capabilities = [
  {
    icon: <ThunderboltOutlined />,
    title: '现代构建链路',
    description: 'Vite 提供开发服务器、热更新和生产构建，TypeScript 全程严格检查。',
  },
  {
    icon: <DeploymentUnitOutlined />,
    title: '清晰的应用分层',
    description: 'app、pages、components 与 shared 职责分离，方便业务代码持续扩展。',
  },
  {
    icon: <ApiOutlined />,
    title: '统一请求层',
    description: 'Axios 实例集中处理 API 地址、认证信息、超时和标准化错误。',
  },
  {
    icon: <BgColorsOutlined />,
    title: '主题基础设施',
    description: 'Ant Design 主题与系统偏好联动，并将用户选择持久化到本地。',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: '运行时兜底',
    description: '应用级错误边界防止白屏，并为错误上报预留明确入口。',
  },
  {
    icon: <CheckCircleOutlined />,
    title: '质量门禁',
    description: '类型检查、ESLint、Prettier、Vitest 和生产构建可通过单命令执行。',
  },
]

export function HomePage() {
  return (
    <Space direction="vertical" size={32} className={styles.page}>
      <section className={styles.hero}>
        <Tag color="blue">READY TO BUILD</Tag>
        <Typography.Title>一套精简、现代、可扩展的 React 应用基础设施</Typography.Title>
        <Typography.Paragraph type="secondary" className={styles.lead}>
          已移除原项目的算法业务和历史构建负担，保留开发新应用真正需要的基础能力。
        </Typography.Paragraph>
        <Space wrap>
          <Tag>React 19</Tag>
          <Tag>TypeScript 6</Tag>
          <Tag>Vite 8</Tag>
          <Tag>Ant Design 6</Tag>
          <Tag>Vitest</Tag>
        </Space>
      </section>

      <Row gutter={[20, 20]}>
        {capabilities.map((capability) => (
          <Col xs={24} md={12} xl={8} key={capability.title}>
            <Card className={styles.card}>
              <Space direction="vertical" size={12}>
                <span className={styles.icon}>{capability.icon}</span>
                <Typography.Title level={4}>{capability.title}</Typography.Title>
                <Typography.Paragraph type="secondary">
                  {capability.description}
                </Typography.Paragraph>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="当前环境">
        <Typography.Text code>mode: {env.mode}</Typography.Text>
        <br />
        <Typography.Text code>apiBaseUrl: {env.apiBaseUrl}</Typography.Text>
      </Card>
    </Space>
  )
}
