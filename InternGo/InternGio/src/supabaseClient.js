import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ipbntcvxlshonvnuzuyg.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlwYm50Y3Z4bHNob252bnV6dXlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4MTgxNjEsImV4cCI6MjA4MzM5NDE2MX0.raR8vXIm8cUL_4RV2Wnf0Lz3Fx6C-zPESFbal-zW5t0'

export const supabase = createClient(supabaseUrl, supabaseKey)