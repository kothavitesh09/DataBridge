import axios from "axios";

function joinURL(baseURL, url) {
    return `${baseURL}/${url}`;
}

class Service {
  constructor() {
    this.domain = "";
    if (import.meta.env.VITE_BZENV === "development") {
      this.domain = import.meta.env.VITE_DEV_PROXY;
    }
  }

  async request(url, method = "POST", data) {
    url = joinURL(this.domain, "api/" + url);

    const res = await axios.request({
      url,
      method,
      data,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return res.data;
  }

  post(url, data) {
    const method = "POST";
    return this.request(url, method, data);
  }

  get(url) {
    const method = "GET";
    return this.request(url, method);
  }

  put(url, data) {
    const method = "PUT";
    return this.request(url, method, data);
  }

  delete(url) {
    const method = "DELETE";
    return this.request(url, method);
  }
}

export default Service
