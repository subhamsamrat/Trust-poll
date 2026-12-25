import axiosClient from "./axios.config";

//get All polls
export const getAllPollsApi = async () => {
  const response = await axiosClient.get('/poll/all-polls');
  console.log('get all polls response=',response);
  return response.data.data;
};

//get a particular poll details
export const getPollDetailApi = async (pollId: string) => {
  const res = await axiosClient.get(`/poll/detail/${pollId}`);
  return res.data.data;
};

//update poll (questions, options, title, isPublished, etc.)
export const updatePollApi = async ({ pollId, data }: { pollId: string; data: any }) => {
  const res = await axiosClient.patch(`/poll/update/${pollId}`, data);
  return res.data.data;
};

// visitor Api
export const visitorApi = async (pollId: string) => {
  const res = await axiosClient.get(`/poll/visit/${pollId}`, {
    skipAuthRedirect: true,
  } as any);
  return res.data;
};

// get poll detail for voting (does not force redirect on 401)
export const getPollDetailForVoteApi = async (pollId: string) => {
  const res = await axiosClient.get(`/poll/detail/${pollId}`, {
    skipAuthRedirect: true,
  } as any);
  return res.data.data;
};

// get poll results
export const getPollResultsApi = async (pollId: string) => {
  const res = await axiosClient.get(`/poll/results/${pollId}`, {
    skipAuthRedirect: true,
  } as any);
  return res.data.data;
};

// submit vote
export const submitVoteApi = async ({
  pollId,
  answers,
}: {
  pollId: string;
  answers: Array<{ questionId: string; optionId: string }>;
}) => {
  const res = await axiosClient.post(
    `/poll/vote/${pollId}`,
    { answers },
    { skipAuthRedirect: true } as any,
  );
  return res.data;
};

//create poll
export const createPollApi=async (payload:object)=>{
  const res=await axiosClient.post(`/poll/create`,payload);
  return res.data.data
}

// delete poll
export const deletePollApi = async (pollId: string) => {
  const res = await axiosClient.delete(`/poll/delete/${pollId}`);
  return res.data;
};