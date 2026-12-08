export function Panel() {
  function handleTopicForm() {

  }

  return (
    <>
      <h1>Create Topic</h1>
      <form onSubmit={handleTopicForm}>
        <label htmlFor="topicName">
        </label>
        <input id="topicname" type="text" />

        <button type="submit">Create Topic</button>
      </form>
    </>
  )
}
