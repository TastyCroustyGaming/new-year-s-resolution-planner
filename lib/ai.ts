import { createGoogleGenerativeAI } from '@ai-sdk/google'

const google = createGoogleGenerativeAI({ apiKey: process.env.API_KEY_GEMINI })

export const guideModel = google('gemini-3.5-flash')
