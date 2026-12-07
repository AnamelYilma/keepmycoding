export const TASK_PANEL_MIN = 260;
export const EDITOR_MIN = 320;
export const TASK_PANEL_MAX_RATIO = 0.6;
export const TASK_PANEL_STORAGE_KEY = 'keepcoding.taskPanelWidth';

// Upper bound for the task panel given the width shared by editor + handle + panel.
export function maxTaskPanelWidth(containerWidth: number, handleWidth = 0): number {
  const max = Math.min(containerWidth * TASK_PANEL_MAX_RATIO, containerWidth - handleWidth - EDITOR_MIN);
  return Math.max(TASK_PANEL_MIN, Math.floor(max));
}

export function clampTaskPanelWidth(width: number, containerWidth: number, handleWidth = 0): number {
  return Math.round(Math.min(Math.max(width, TASK_PANEL_MIN), maxTaskPanelWidth(containerWidth, handleWidth)));
}
