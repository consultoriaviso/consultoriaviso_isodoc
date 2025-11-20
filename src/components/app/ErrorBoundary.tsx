import React from "react"

type Props = { children: React.ReactNode }

type State = { hasError: boolean; error?: any }

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error }
  }

  componentDidCatch(error: any, info: any) {
    console.error("UI ErrorBoundary caught:", error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen p-6">
          <div className="max-w-xl w-full bg-white border rounded-md p-6 shadow">
            <h1 className="text-xl font-semibold mb-2">Ocorreu um erro inesperado</h1>
            <p className="text-sm text-muted-foreground mb-4">Tente recarregar a página. Se persistir, entre em contato com o suporte.</p>
            <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-48">{String(this.state.error || "")}</pre>
            <button className="mt-4 px-4 py-2 bg-primary text-white rounded" onClick={() => window.location.reload()}>Recarregar</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

