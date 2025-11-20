import fs from 'fs'

const readEnv = () => {
  const env = fs.readFileSync('.env','utf-8')
  const get = (k) => (env.match(new RegExp('^'+k+'=(.+)$','m'))||[])[1]?.trim()
  return {
    SUPABASE_URL: get('VITE_SUPABASE_URL'),
    SUPABASE_ANON: get('VITE_SUPABASE_ANON_KEY'),
    RESEND_KEY: get('RESEND_API_KEY') || process.env.RESEND_API_KEY
  }
}

const sleep = (ms)=> new Promise(r=>setTimeout(r,ms))

const verifyDomain = async (key) => {
  const list = await fetch('https://api.resend.com/domains',{ headers:{ Authorization:'Bearer '+key }})
  const lj = await list.json()
  const dom = (lj.data||lj.domains||[]).find(x=>x.name==='app.isodoc.com.br')
  if (!dom) return { status: 'missing' }
  if (dom.status === 'verified') return { status:'verified' }
  const v = await fetch('https://api.resend.com/domains/'+dom.id+'/verify',{ method:'POST', headers:{ Authorization:'Bearer '+key }})
  return { status: dom.status, code: v.status }
}

const getPendingUsers = async (env) => {
  const url = env.SUPABASE_URL.replace(/\/$/,'') + '/functions/v1/admin-get-pending-users'
  const resp = await fetch(url,{ method:'POST', headers:{ 'Content-Type':'application/json', apikey: env.SUPABASE_ANON, Authorization: 'Bearer '+ env.SUPABASE_ANON }, body: '{}' })
  const json = await resp.json()
  return Array.isArray(json.users) ? json.users : []
}

const resendInvite = async (env, user) => {
  const url = env.SUPABASE_URL.replace(/\/$/,'') + '/functions/v1/user-invite'
  await fetch(url,{ method:'POST', headers:{ 'Content-Type':'application/json', apikey: env.SUPABASE_ANON, Authorization: 'Bearer '+ env.SUPABASE_ANON }, body: JSON.stringify({ email: user.email, username: user.username, message: 'Confirme seu e-mail para acessar o ISODOC' }) })
}

const main = async () => {
  const env = readEnv()
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON || !env.RESEND_KEY) {
    console.log('ENV_MISSING')
    return
  }
  let tries = 0
  while (tries < 60) {
    const st = await verifyDomain(env.RESEND_KEY)
    if (st.status === 'verified') break
    await sleep(60000)
    tries++
  }
  const users = await getPendingUsers(env)
  for (const u of users) {
    await resendInvite(env, u)
    await sleep(500)
  }
  console.log('DONE', { invited: users.length })
}

main()
