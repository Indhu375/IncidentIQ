import { useState } from 'react'
import {
  CheckSquare,
  Plus,
  Pencil,
  Check,
  X,
  Calendar,
  User,
  Loader2
} from 'lucide-react'
import { addActionItem, updateActionItem } from '../../api/incidentsApi'
import { PRIORITIES } from '../../constants/incidentOptions'
import { PriorityBadge } from '../common/Badges'
import {
  formatDate,
  toDateInputValue,
  getErrorMessage
} from '../../utils/formatters'
import { useToast } from '../../context/ToastContext'

export default function ActionItemsSection({
  incidentId,
  actionItems = [],
  onActionItemsUpdated
}) {
  const toast = useToast()

  // New action item state
  const [newTitle, setNewTitle] = useState('')
  const [newOwner, setNewOwner] = useState('')
  const [newPriority, setNewPriority] = useState('Medium')
  const [newDueDate, setNewDueDate] = useState('')
  const [titleError, setTitleError] = useState('')
  const [adding, setAdding] = useState(false)

  // Editing existing action item state
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState({
    title: '',
    owner: '',
    priority: 'Medium',
    dueDate: '',
    completed: false
  })
  const [updatingId, setUpdatingId] = useState(null)

  const completedCount = actionItems.filter((item) => item.completed).length

  const handleAddActionItem = async (e) => {
    e.preventDefault()

    if (!newTitle.trim()) {
      setTitleError('Action item title is required.')
      return
    }

    try {
      setAdding(true)
      setTitleError('')
      const payload = {
        title: newTitle.trim(),
        owner: newOwner.trim() || 'Unassigned',
        priority: newPriority
      }
      if (newDueDate) {
        payload.dueDate = newDueDate
      }

      const result = await addActionItem(incidentId, payload)
      setNewTitle('')
      setNewOwner('')
      setNewPriority('Medium')
      setNewDueDate('')
      toast.success('Action item added.')

      if (onActionItemsUpdated) {
        await onActionItemsUpdated(result.data)
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add action item.'))
    } finally {
      setAdding(false)
    }
  }

  const handleToggleCompleted = async (item) => {
    try {
      setUpdatingId(item._id)
      await updateActionItem(incidentId, item._id, {
        completed: !item.completed
      })
      toast.success(
        !item.completed
          ? 'Action item marked completed.'
          : 'Action item marked open.'
      )
      if (onActionItemsUpdated) {
        await onActionItemsUpdated()
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update action item.'))
    } finally {
      setUpdatingId(null)
    }
  }

  const startEditing = (item) => {
    setEditingId(item._id)
    setEditValues({
      title: item.title || '',
      owner: item.owner || '',
      priority: item.priority || 'Medium',
      dueDate: toDateInputValue(item.dueDate),
      completed: Boolean(item.completed)
    })
  }

  const cancelEditing = () => {
    setEditingId(null)
  }

  const handleSaveEdit = async (actionItemId) => {
    if (!editValues.title.trim()) {
      toast.error('Action item title cannot be empty.')
      return
    }

    try {
      setUpdatingId(actionItemId)
      const payload = {
        title: editValues.title.trim(),
        owner: editValues.owner.trim() || 'Unassigned',
        priority: editValues.priority,
        completed: editValues.completed,
        dueDate: editValues.dueDate || null
      }

      await updateActionItem(incidentId, actionItemId, payload)
      setEditingId(null)
      toast.success('Action item updated.')
      if (onActionItemsUpdated) {
        await onActionItemsUpdated()
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update action item.'))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <CheckSquare className="h-5 w-5 text-blue-400" />
          <h2 className="text-base font-semibold text-slate-100">
            Follow-up Action Items
          </h2>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
          {completedCount} / {actionItems.length} completed
        </span>
      </div>

      {/* Action items list */}
      <div className="mt-5 space-y-3">
        {actionItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center">
            <p className="text-sm text-slate-400">
              No follow-up action items created yet.
            </p>
          </div>
        ) : (
          actionItems.map((item) => {
            const isEditing = editingId === item._id
            const isBusy = updatingId === item._id

            if (isEditing) {
              return (
                <div
                  key={item._id}
                  className="rounded-lg border border-blue-500/40 bg-slate-950/80 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-400">
                        Title
                      </label>
                      <input
                        type="text"
                        value={editValues.title}
                        onChange={(e) =>
                          setEditValues((prev) => ({
                            ...prev,
                            title: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-400">
                        Owner
                      </label>
                      <input
                        type="text"
                        value={editValues.owner}
                        onChange={(e) =>
                          setEditValues((prev) => ({
                            ...prev,
                            owner: e.target.value
                          }))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-400">
                          Priority
                        </label>
                        <select
                          value={editValues.priority}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              priority: e.target.value
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p} className="bg-slate-900">
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-400">
                          Due Date
                        </label>
                        <input
                          type="date"
                          value={editValues.dueDate}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              dueDate: e.target.value
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editValues.completed}
                        onChange={(e) =>
                          setEditValues((prev) => ({
                            ...prev,
                            completed: e.target.checked
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
                      />
                      Mark as completed
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item._id)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <div
                key={item._id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggleCompleted(item)}
                    disabled={isBusy}
                    aria-label={
                      item.completed
                        ? 'Mark action item incomplete'
                        : 'Mark action item complete'
                    }
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      item.completed
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                        : 'border-slate-600 bg-slate-900 text-transparent hover:border-blue-400'
                    }`}
                  >
                    {isBusy ? (
                      <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-medium ${
                          item.completed
                            ? 'line-through text-slate-500'
                            : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <PriorityBadge priority={item.priority} />
                      <span
                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                          item.completed
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {item.completed ? 'Completed' : 'Pending'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-slate-500" />
                        {item.owner || 'Unassigned'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        Due: {item.dueDate ? formatDate(item.dueDate) : 'No due date'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startEditing(item)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                  aria-label="Edit action item"
                  title="Edit action item"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Add new action item form */}
      <form
        onSubmit={handleAddActionItem}
        className="mt-6 rounded-lg border border-slate-800/80 bg-slate-950/50 p-4"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Add Action Item
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="action-title" className="sr-only">
              Action item title
            </label>
            <input
              id="action-title"
              type="text"
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value)
                if (titleError) setTitleError('')
              }}
              placeholder="e.g., Add circuit breaker alerts"
              className={`w-full rounded-lg border bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 ${
                titleError
                  ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-700/80 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {titleError && (
              <p className="mt-1 text-xs text-red-400">{titleError}</p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="action-owner" className="sr-only">
              Owner
            </label>
            <input
              id="action-owner"
              type="text"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              placeholder="Owner (e.g., Alex)"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="action-priority" className="sr-only">
              Priority
            </label>
            <select
              id="action-priority"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-slate-900">
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="action-due-date" className="sr-only">
              Due date
            </label>
            <input
              id="action-due-date"
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 transition-colors"
          >
            {adding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {adding ? 'Adding...' : 'Add Action Item'}
          </button>
        </div>
      </form>
    </section>
  )
}
