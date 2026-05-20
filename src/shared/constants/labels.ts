/**
 * UI label constants
 */
export const LABELS = {
  TEMPLATE: {
    FIELDS_COUNT: (count: number) => `${count} ${count === 1 ? 'field' : 'fields'}`,
    SUBMISSIONS_COUNT: (count: number) => `${count} ${count === 1 ? 'submission' : 'submissions'}`,
    MODIFIED_PREFIX: 'Modified',
    CREATE_BUTTON: 'Create Form',
    CREATE_BUTTON_SHORT: '+ New',
  },
  ACTIONS: {
    EDIT: 'Edit',
    FILL: 'Fill',
    RESPONSES: 'Responses',
    RESPONSES_SHORT: 'Resp',
    DELETE: 'Delete',
    DELETE_SHORT: 'Del',
  },
  CONFIRM: {
    DELETE_TEMPLATE: 'Delete this form?',
  },
  EMPTY_STATE: {
    NO_TEMPLATES_TITLE: 'No forms yet',
    NO_TEMPLATES_DESCRIPTION: 'Create your first form to get started',
  },
} as const
