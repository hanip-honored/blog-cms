<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $viewer = auth('sanctum')->user();

        $query = Post::query()->with(['author', 'categories'])->latest();

        if (!$viewer) {
            $query->where('status', 'PUBLISHED');
        } elseif ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('category')) {
            $query->whereHas('categories', fn ($q) => $q->where('slug', $request->input('category')));
        }

        if ($request->filled('q')) {
            $term = $request->input('q');
            $query->where('title', 'like', "%{$term}%");
        }

        return PostResource::collection($query->paginate(9)->withQueryString());
    }

    public function show(Post $post)
    {
        if ($post->status !== 'PUBLISHED') {
            $viewer = auth('sanctum')->user();
            abort_unless($viewer && ($viewer->isAdmin() || $viewer->id === $post->user_id), 404);
        }

        return new PostResource($post->load(['author', 'categories']));
    }

    public function store(Request $request)
    {
        $data = $this->validateData($request);

        $post = new Post([
            'title'       => $data['title'],
            'excerpt'     => $data['excerpt'] ?? null,
            'content'     => $data['content'],
            'cover_image' => $data['cover_image'] ?? null,
            'status'      => $data['status'],
        ]);
        $post->user_id = $request->user()->id;
        $post->slug    = $this->uniqueSlug($data['title']);
        if ($post->status === 'PUBLISHED') {
            $post->published_at = now();
        }
        $post->save();
        $post->categories()->sync($data['category_ids'] ?? []);

        return (new PostResource($post->load(['author', 'categories'])))
            ->response()->setStatusCode(201);
    }

    public function update(Request $request, Post $post)
    {
        Gate::authorize('update', $post);

        $data = $this->validateData($request);

        if ($data['title'] !== $post->title) {
            $post->slug = $this->uniqueSlug($data['title'], $post->id);
        }
        $post->fill([
            'title'       => $data['title'],
            'excerpt'     => $data['excerpt'] ?? null,
            'content'     => $data['content'],
            'cover_image' => $data['cover_image'] ?? null,
            'status'      => $data['status'],
        ]);
        if ($post->status === 'PUBLISHED' && empty($post->published_at)) {
            $post->published_at = now();
        }
        if ($post->status === 'DRAFT') {
            $post->published_at = null;
        }
        $post->save();
        $post->categories()->sync($data['category_ids'] ?? []);

        return new PostResource($post->load(['author', 'categories']));
    }

    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->json(['message' => 'Post dihapus']);
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'title'          => ['required', 'string', 'max:255'],
            'content'        => ['required', 'string'],
            'excerpt'        => ['nullable', 'string', 'max:500'],
            'cover_image'    => ['nullable', 'url', 'max:2048'],
            'status'         => ['required', 'in:DRAFT,PUBLISHED'],
            'category_ids'   => ['array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
        ]);
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'post';
        $slug = $base;
        $i = 2;
        while (
            Post::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base.'-'.$i++;
        }
        return $slug;
    }
}
