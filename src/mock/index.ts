export default [
  {
    type: 'get',
    url: '/user/login',
    response: () => {
      return { isAuth: true }
    }
  }

  /*{
    type: 'post',
    url: '/api/health-data',
    response: () => {
      return { code: 0 }
    }
  }*/
]
