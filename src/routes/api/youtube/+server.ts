import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import 'dotenv/config';

// YouTube Data API v3 endpoint
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// Function to extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
	const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
	const match = url.match(regExp);
	return match && match[7].length === 11 ? match[7] : null;
}

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const { url } = await request.json();

		if (!url) {
			return json({ error: 'YouTube URL is required' }, { status: 400 });
		}

		// Extract video ID from URL
		const videoId = extractVideoId(url);
		if (!videoId) {
			return json({ error: 'Invalid YouTube URL' }, { status: 400 });
		}

		// Get API key from environment
		const apiKey = process.env.YOUTUBE_API_KEY;
		console.log('API Key loaded:', apiKey ? 'Yes' : 'No');
		console.log(
			'Available env keys:',
			Object.keys(process.env).filter((key) => key.includes('YOUTUBE'))
		);

		if (!apiKey) {
			return json({ error: 'YouTube API key not configured' }, { status: 500 });
		}

		// Fetch video data from YouTube API
		const apiUrl = `${YOUTUBE_API_BASE}/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${apiKey}`;

		const response = await fetch(apiUrl);
		const data = await response.json();

		if (!response.ok) {
			console.error('YouTube API Error:', data);
			return json({ error: 'Failed to fetch video data from YouTube API' }, { status: 500 });
		}

		if (!data.items || data.items.length === 0) {
			return json({ error: 'Video not found' }, { status: 404 });
		}

		const video = data.items[0];

		// Extract and format the video data
		const videoData = {
			id: video.id,
			title: video.snippet.title,
			description: video.snippet.description,
			channelTitle: video.snippet.channelTitle,
			publishedAt: video.snippet.publishedAt,
			thumbnails: video.snippet.thumbnails,
			duration: video.contentDetails.duration,
			viewCount: video.statistics.viewCount,
			likeCount: video.statistics.likeCount,
			commentCount: video.statistics.commentCount,
			tags: video.snippet.tags || [],
			categoryId: video.snippet.categoryId,
			defaultLanguage: video.snippet.defaultLanguage,
			url: url
		};

		return json({ success: true, data: videoData });
	} catch (error) {
		console.error('Error fetching YouTube data:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
};
