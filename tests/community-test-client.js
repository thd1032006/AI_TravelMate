'use strict';
const { randomUUID }=require('node:crypto');
function requireIsolation() {
  if(!process.env.TRAVEL_TEST_ADMIN || !process.env.TRAVEL_TRIP_DB_PATH || !process.env.PORT) throw Error('Chạy qua tests/isolated-server.js');
}
async function api(path,user,method='GET',body) {
  const res=await fetch('http://127.0.0.1:'+process.env.PORT+'/api/v1'+path,{method,headers:{'Content-Type':'application/json',
    ...(user ? {Authorization:'Bearer '+user.token}: {})},body:body && JSON.stringify(body)});
  return {...await res.json(),status:res.status};
}
async function member(name) {
  const email=randomUUID()+'@example.test',password=randomUUID()+'Aa1!';
  const res=await api('/auth/register',null,'POST',{name,email,password,confirmPassword:password});
  if(!res.user) throw Error(res.error);return {...res.user,email,password};
}
async function adminSession() {
  const res=await api('/auth/admin/login',null,'POST',{email:process.env.TRAVEL_TEST_ADMIN,password:process.env.TRAVEL_TEST_PASSWORD});
  if(!res.user)throw Error(res.error);return res.user;
}
module.exports={requireIsolation,api,member,adminSession};
