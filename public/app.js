// menu shown on every page
document.body.insertAdjacentHTML('afterbegin', `
<nav class="navbar navbar-dark bg-dark mb-4"><div class="container justify-content-start gap-3 flex-wrap">
  <a class="navbar-brand" href="index.html">Library</a>
  <a class="link-light" href="books.html">Books</a>
  <a class="link-light" href="members.html">Members</a>
  <a class="link-light" href="borrowings.html">Borrowing</a>
</div></nav>`);

// sends requests to your API
async function api(url, method = 'GET', body) {
  const res = await fetch('/api/' + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}