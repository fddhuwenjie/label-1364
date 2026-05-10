import React, { useCallback } from 'react'
import { Tabs, Modal } from 'antd'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEditorStore } from '../stores/editorStore'
import type { TabInfo } from '../types/tab'

interface SortableTabProps {
  tab: TabInfo
}

const SortableTab: React.FC<SortableTabProps> = ({ tab }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tab.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    userSelect: 'none',
  }

  const label = (
    <span ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {tab.isModified && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: 'var(--accent-amber, #f59e0b)',
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      )}
      <span>{tab.path ? tab.name : `${tab.name}`}</span>
    </span>
  )

  return label
}

interface TabBarProps {
  onCloseTab: (tabId: string) => void
}

const TabBar: React.FC<TabBarProps> = ({ onCloseTab }) => {
  const { tabs, activeTabId, setActiveTab, reorderTabs } = useEditorStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = tabs.findIndex((t) => t.id === active.id)
      const newIndex = tabs.findIndex((t) => t.id === over.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderTabs(oldIndex, newIndex)
      }
    },
    [tabs, reorderTabs]
  )

  const handleTabEdit = useCallback(
    (targetKey: string | React.MouseEvent | React.KeyboardEvent, action: 'add' | 'remove') => {
      if (action === 'remove' && typeof targetKey === 'string') {
        onCloseTab(targetKey)
      }
    },
    [onCloseTab]
  )

  const items = tabs.map((tab) => ({
    key: tab.id,
    label: (
      <span data-tab-id={tab.id}>
        <SortableTab tab={tab} />
      </span>
    ),
    closable: true,
  }))

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 1) {
        e.preventDefault()
        const tabEl = (e.target as HTMLElement).closest('[data-tab-id]')
        if (tabEl) {
          const tabId = tabEl.getAttribute('data-tab-id')
          if (tabId) {
            onCloseTab(tabId)
          }
        }
      }
    },
    [onCloseTab]
  )

  return (
    <div className="tab-bar-container" onMouseDown={handleMouseDown}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tabs.map((t) => t.id)} strategy={horizontalListSortingStrategy}>
          <Tabs
            type="editable-card"
            hideAdd
            activeKey={activeTabId ?? undefined}
            onChange={(key) => setActiveTab(key)}
            onEdit={handleTabEdit}
            items={items}
            size="small"
            className="editor-tabs"
          />
        </SortableContext>
      </DndContext>
    </div>
  )
}

export default TabBar

export function useTabClose() {
  const { closeTab } = useEditorStore()

  const handleCloseTab = useCallback(
    (tabId: string) => {
      const tab = useEditorStore.getState().tabs.find((t) => t.id === tabId)
      if (!tab) return

      if (tab.isModified) {
        Modal.confirm({
          title: '未保存的更改',
          content: `文件 "${tab.name}" 有未保存的修改，确定要关闭吗？`,
          okText: '关闭',
          cancelText: '取消',
          okButtonProps: { danger: true },
          onOk: () => {
            closeTab(tabId)
          },
        })
      } else {
        closeTab(tabId)
      }
    },
    [closeTab]
  )

  return handleCloseTab
}
