import { getAllPollsApi, getPollDetailApi, updatePollApi, createPollApi, deletePollApi } from "#/api/dashboard.api";
import { toast } from "@heroui/react";
import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

// Get All Polls Query Hook
export function useAllPollsApi() {
  return useQuery({
    queryKey: ['getAllPolls'],
    queryFn: getAllPollsApi,
    staleTime: 1000 * 60 * 5,   
  })
}

//get particular poll details
export function pollDetailsApi(pollId:string,options?: Partial<UseQueryOptions<any, any, any, any>>){
  return useQuery({
    queryKey: ['PollDetails',pollId],
    queryFn:()=> getPollDetailApi(pollId),  
    staleTime: 1000 * 60 * 5, 
    ...options  
  })
}

// Update poll 
export function useUpdatePoll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePollApi,
    onSuccess: (resData: any, variables) => {
      if (resData?.poll && resData?.questions) {
        queryClient.setQueryData(['PollDetails', variables.pollId], {
          poll: resData.poll,
          questions: resData.questions,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['PollDetails', variables.pollId] });
      queryClient.invalidateQueries({ queryKey: ['getAllPolls'] });
      queryClient.invalidateQueries({ queryKey: ['pollDashboard'] });
    },
  });
}

//createPoll 
export function useCreatePollApi() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPollApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getAllPolls'] });
      queryClient.invalidateQueries({ queryKey: ['pollDashboard'] });
    },
    onError: (err: any) => {
      console.log("ERROR:", err);

      const errorMessage =
        err.response?.data?.message || err.message || 'Something went wrong'
      toast.danger(errorMessage)
    },
  })
}

// Delete poll
export function useDeletePoll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePollApi,
    onSuccess: (_, pollId) => {
      queryClient.removeQueries({ queryKey: ['PollDetails', pollId] });
      queryClient.invalidateQueries({ queryKey: ['getAllPolls'] });
      queryClient.invalidateQueries({ queryKey: ['pollDashboard'] });
    },
  });
}