import { Component, type ErrorInfo, type PropsWithChildren } from 'react'
import { Button, Result } from 'antd'

type State = {
  hasError: boolean
}

export class AppErrorBoundary extends Component<PropsWithChildren, State> {
  public state: State = { hasError: false }

  public static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error', error, info)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Result
          status="500"
          title="应用出现异常"
          subTitle="请刷新页面重试；如果问题持续出现，请查看浏览器控制台。"
          extra={
            <Button type="primary" onClick={() => window.location.reload()}>
              刷新页面
            </Button>
          }
        />
      )
    }

    return this.props.children
  }
}
