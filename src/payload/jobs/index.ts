import { pingIndexNowTask } from './pingIndexNow'
import { purgeOldInquiriesTask } from './purgeOldInquiries'

export const tasks = [purgeOldInquiriesTask, pingIndexNowTask]
