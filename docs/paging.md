# Spring Data REST boundary

Example request: GET /api/v1/jobs?page=0&size=20&sort=createdAt,desc&sort=id,desc

Bind Pageable. Validate page size and supported sort fields. Add a unique secondary order when absent. Apply exactly the same profile restrictions before counting and paging. Map domain items to DTOs with Page.map. Return org.springframework.data.web.PagedModel<>(page) or use VIA_DTO globally. Keep PageImpl internals out of client contracts.

Illustrative response with a single job:

```json
{
  "content": [{ "id": "demo" }],
  "page": { "size": 20, "number": 0, "totalElements": 1, "totalPages": 1 }
}
```

Generate client types from OpenAPI. Test empty, last, out-of-range and forbidden pages plus tied sort values. For browsing without totals, evaluate Slice or keyset scrolling. A live queue may shift between page requests. Use query snapshots for bulk actions.
