const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
const tasksUrl = `${apiBaseUrl}/api/tasks`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message = responseText;
    try {
      const problem = JSON.parse(responseText);
      message = problem.detail || problem.title || responseText;
    } catch {
      // Keep the response text when the server does not return JSON.
    }
    throw new Error(message || `Request failed with status ${response.status}.`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const getTasks = (signal) => request(tasksUrl, { signal });

export const createTask = (task) => request(tasksUrl, {
  method: 'POST',
  body: JSON.stringify(task),
});

export const updateTask = (id, task) => request(`${tasksUrl}/${id}`, {
  method: 'PUT',
  body: JSON.stringify(task),
});

export const deleteTask = (id) => request(`${tasksUrl}/${id}`, {
  method: 'DELETE',
});
