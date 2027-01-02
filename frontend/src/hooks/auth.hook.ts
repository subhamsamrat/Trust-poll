import { useMutation, useQueryClient } from '@tanstack/react-query'
import { googleLoginApi, loginApi, signupApi } from '../api/auth.api.ts'
import { toast } from '@heroui/react'
import { useNavigate } from '@tanstack/react-router'
import { setStoredUser } from '../lib/currentUser.ts'
import { useSocket } from '#/socket/socketProvider.tsx'


//sign-up hook
export function useSignupUser() {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: signupApi,
    onSuccess: (res) => {
      toast.success(res.message ? res.message : 'Registered Success')
      navigate({
        to: '/login',
      })
    },
    onError: (err: any) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Something went wrong'
      toast.danger(errorMessage)
    },
  })
}

function useAuthSuccessHandler() {
  const socketClient = useSocket()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return (res: any) => {
    toast.success(res.message ? res.message : 'Login Success')
    const user = { user: res.data.user, accessToken: res.data.accessToken }
    setStoredUser(user)
    queryClient.setQueryData(['currentUser'], user)
    socketClient.connect()
    if (typeof window !== 'undefined') {
      const storedRedirect = sessionStorage.getItem('redirectAfterLogin')
      if (storedRedirect && storedRedirect.startsWith('/')) {
        sessionStorage.removeItem('redirectAfterLogin')
        window.location.assign(storedRedirect)
        return
      }
    }
    navigate({
      to: '/dashboard',
    })
  }
}

//login hook
export function useLoginUser() {
  const handleAuthSuccess = useAuthSuccessHandler()
  return useMutation({
    mutationFn: loginApi,
    onSuccess: handleAuthSuccess,
    onError: (err: any) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Something went wrong'
      toast.danger(errorMessage)
    },
  })
}

//google login hook
export function useGoogleLoginUser() {
  const handleAuthSuccess = useAuthSuccessHandler()
  return useMutation({
    mutationFn: googleLoginApi,
    onSuccess: handleAuthSuccess,
    onError: (err: any) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Something went wrong'
      toast.danger(errorMessage)
    },
  })
}