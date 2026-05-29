import { useState } from "react";
import { authApi, publicApi } from "./axiosConfig";

export function useApi(isPublic = false) {
  const api = isPublic ? publicApi : authApi;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const request = async (method: any, url: string, body?: any) => {
    setLoading(true);
    setError(null);

    try {
      const res = await api({
        method,
        url,
        data: body,
      });
      setData(res.data);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, data, request };
}
