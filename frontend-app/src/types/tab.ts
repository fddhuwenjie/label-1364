export interface TabInfo {
  id: string
  name: string
  path: string | null
  content: string
  lastModified: number
  isModified: boolean
  scrollTop: number
  scrollHeight: number
}

export interface TabState {
  tabs: TabInfo[]
  activeTabId: string | null
}
