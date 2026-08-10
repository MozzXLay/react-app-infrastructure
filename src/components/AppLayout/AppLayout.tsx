import { GithubOutlined, HomeOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { Button, Flex, Layout, Menu, Space, Typography } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '@/shared/theme'
import styles from './AppLayout.module.css'

const { Header, Content, Footer } = Layout

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { mode, toggleMode } = useTheme()

  return (
    <Layout className={styles.layout}>
      <Header className={styles.header}>
        <Flex align="center" justify="space-between" gap={24}>
          <Space size="middle">
            <GithubOutlined className={styles.logo} />
            <Typography.Text className={styles.brand} strong>
              React Infrastructure
            </Typography.Text>
          </Space>

          <Flex align="center" gap={12} className={styles.navigation}>
            <Menu
              theme="dark"
              mode="horizontal"
              selectedKeys={[location.pathname]}
              items={[{ key: '/', icon: <HomeOutlined />, label: '首页' }]}
              onClick={({ key }) => navigate(key)}
            />
            <Button
              type="text"
              aria-label={mode === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
              icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleMode}
              className={styles.themeButton}
            />
          </Flex>
        </Flex>
      </Header>

      <Content className={styles.content}>
        <Outlet />
      </Content>

      <Footer className={styles.footer}>
        React App Infrastructure · React 19 + Vite 8 + TypeScript
      </Footer>
    </Layout>
  )
}
