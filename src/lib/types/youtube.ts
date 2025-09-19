export interface YouTubeVideoData {
	id: string;
	title: string;
	description: string;
	channelTitle: string;
	publishedAt: string;
	thumbnails: {
		default?: { url: string; width: number; height: number };
		medium?: { url: string; width: number; height: number };
		high?: { url: string; width: number; height: number };
		standard?: { url: string; width: number; height: number };
		maxres?: { url: string; width: number; height: number };
	};
	duration: string;
	viewCount: string;
	likeCount?: string;
	commentCount?: string;
	tags: string[];
	categoryId: string;
	defaultLanguage?: string;
	url: string;
}

export interface YouTubeApiResponse {
	success: boolean;
	data?: YouTubeVideoData;
	error?: string;
}
