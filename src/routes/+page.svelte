<script lang="ts">
	import type { YouTubeVideoData, YouTubeApiResponse } from '$lib/types/youtube';

	let youtubeUrl = '';
	let isAnalyzing = false;
	let videoData: YouTubeVideoData | null = null;
	let error: string | null = null;

	async function analyzeVideo(url: string) {
		if (!url.trim()) {
			error = 'Please enter a YouTube URL';
			return;
		}

		isAnalyzing = true;
		error = null;
		videoData = null;

		try {
			const response = await fetch('/api/youtube', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ url: url.trim() })
			});

			const result: YouTubeApiResponse = await response.json();

			if (result.success && result.data) {
				videoData = result.data;
			} else {
				error = result.error || 'Failed to fetch video data';
			}
		} catch (err) {
			console.error('Error analyzing video:', err);
			error = 'An error occurred while analyzing the video';
		} finally {
			isAnalyzing = false;
		}
	}

	function formatDuration(duration: string): string {
		// Convert ISO 8601 duration to readable format
		const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
		if (!match) return duration;

		const hours = match[1] ? parseInt(match[1].slice(0, -1)) : 0;
		const minutes = match[2] ? parseInt(match[2].slice(0, -1)) : 0;
		const seconds = match[3] ? parseInt(match[3].slice(0, -1)) : 0;

		if (hours > 0) {
			return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
		} else {
			return `${minutes}:${seconds.toString().padStart(2, '0')}`;
		}
	}

	function formatNumber(num: string): string {
		const number = parseInt(num);
		if (number >= 1000000) {
			return (number / 1000000).toFixed(1) + 'M';
		} else if (number >= 1000) {
			return (number / 1000).toFixed(1) + 'K';
		}
		return number.toLocaleString();
	}
</script>

<main class="flex min-h-screen flex-col items-stretch justify-center p-24">
	<h1 class="pb-4 text-start text-4xl font-bold">Youtube Analyze</h1>
	<div class="flex flex-row gap-2">
		<input
			bind:value={youtubeUrl}
			class="input flex-4"
			type="text"
			placeholder="Enter YouTube URL"
			disabled={isAnalyzing}
		/>
		<button
			class="btn flex-1 btn-primary"
			on:click={() => analyzeVideo(youtubeUrl)}
			disabled={isAnalyzing}
		>
			{#if isAnalyzing}
				<span class="loading loading-sm loading-spinner"></span>
				Analyzing...
			{:else}
				Analyze
			{/if}
		</button>
	</div>

	{#if error}
		<div class="mt-4 alert alert-error">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-6 w-6 shrink-0 stroke-current"
				fill="none"
				viewBox="0 0 24 24"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
				/>
			</svg>
			<span>{error}</span>
		</div>
	{/if}

	{#if videoData}
		<div class="divider"></div>
		<div class="card bg-base-100 shadow-xl">
			<figure>
				<img
					src={videoData.thumbnails.high?.url ||
						videoData.thumbnails.medium?.url ||
						videoData.thumbnails.default?.url}
					alt={videoData.title}
					class="max-h-64 w-full object-cover"
				/>
			</figure>
			<div class="card-body">
				<h2 class="card-title text-2xl">{videoData.title}</h2>
				<p class="text-lg font-semibold text-primary">{videoData.channelTitle}</p>

				<div class="stats mt-4 stats-horizontal shadow">
					<div class="stat">
						<div class="stat-title">Views</div>
						<div class="stat-value text-lg">{formatNumber(videoData.viewCount)}</div>
					</div>
					{#if videoData.likeCount}
						<div class="stat">
							<div class="stat-title">Likes</div>
							<div class="stat-value text-lg">{formatNumber(videoData.likeCount)}</div>
						</div>
					{/if}
					<div class="stat">
						<div class="stat-title">Duration</div>
						<div class="stat-value text-lg">{formatDuration(videoData.duration)}</div>
					</div>
				</div>

				<div class="mt-4">
					<h3 class="mb-2 text-lg font-semibold">Description</h3>
					<p class="line-clamp-3 text-sm opacity-70">
						{videoData.description.length > 200
							? videoData.description.substring(0, 200) + '...'
							: videoData.description}
					</p>
				</div>

				{#if videoData.tags.length > 0}
					<div class="mt-4">
						<h3 class="mb-2 text-lg font-semibold">Tags</h3>
						<div class="flex flex-wrap gap-2">
							{#each videoData.tags.slice(0, 10) as tag}
								<span class="badge badge-outline">{tag}</span>
							{/each}
							{#if videoData.tags.length > 10}
								<span class="badge">+{videoData.tags.length - 10} more</span>
							{/if}
						</div>
					</div>
				{/if}

				<div class="mt-4 text-sm opacity-70">
					<p>Published: {new Date(videoData.publishedAt).toLocaleDateString()}</p>
					{#if videoData.commentCount}
						<p>Comments: {formatNumber(videoData.commentCount)}</p>
					{/if}
				</div>

				<div class="mt-4 card-actions justify-end">
					<a href={videoData.url} target="_blank" rel="noopener noreferrer" class="btn btn-primary">
						Watch on YouTube
					</a>
				</div>
			</div>
		</div>
	{/if}
</main>
