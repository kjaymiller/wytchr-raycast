import { Action, ActionPanel, Grid, Icon, Keyboard, Toast, showToast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { favoriteVideo, hideVideo, listVideos, markWatched, Video } from "./api";

export default function LatestVideos() {
  const { data, isLoading, revalidate } = usePromise(listVideos);
  const videos = data ?? [];

  async function runAction(label: string, action: () => Promise<unknown>, done: string) {
    const toast = await showToast({ style: Toast.Style.Animated, title: label });
    try {
      await action();
      toast.style = Toast.Style.Success;
      toast.title = done;
      await revalidate();
    } catch (error) {
      toast.style = Toast.Style.Failure;
      toast.title = "Failed";
      toast.message = error instanceof Error ? error.message : String(error);
    }
  }

  return (
    <Grid
      columns={4}
      aspectRatio="16/9"
      fit={Grid.Fit.Fill}
      isLoading={isLoading}
      searchBarPlaceholder="Filter latest videos…"
    >
      {!isLoading && videos.length === 0 ? (
        <Grid.EmptyView
          icon={Icon.Video}
          title="No new videos"
          description="You're caught up, or no channels are subscribed yet."
        />
      ) : (
        videos.map((video) => <VideoItem key={video.videoId} video={video} runAction={runAction} />)
      )}
    </Grid>
  );
}

function VideoItem({
  video,
  runAction,
}: {
  video: Video;
  runAction: (label: string, action: () => Promise<unknown>, done: string) => Promise<void>;
}) {
  const subtitleParts = [video.channel, video.uploadDate, video.duration].filter(Boolean);

  return (
    <Grid.Item
      content={video.thumbnailUrl ?? Icon.Video}
      title={video.title}
      subtitle={subtitleParts.join(" · ")}
      keywords={[video.channel]}
      actions={
        <ActionPanel>
          <Action.OpenInBrowser url={video.url} title="Open Video" />
          <Action.CopyToClipboard content={video.url} title="Copy Link" shortcut={Keyboard.Shortcut.Common.Copy} />
          <ActionPanel.Section>
            <Action
              icon={Icon.Checkmark}
              title="Mark as Watched"
              shortcut={{ modifiers: ["cmd"], key: "w" }}
              onAction={() => runAction("Marking watched…", () => markWatched(video.videoId), "Marked watched")}
            />
            <Action
              icon={Icon.Star}
              title="Favorite"
              shortcut={{ modifiers: ["cmd"], key: "f" }}
              onAction={() => runAction("Favoriting…", () => favoriteVideo(video.videoId), "Favorited")}
            />
            <Action
              icon={Icon.EyeDisabled}
              title="Hide"
              shortcut={{ modifiers: ["cmd"], key: "h" }}
              onAction={() => runAction("Hiding…", () => hideVideo(video.videoId), "Hidden")}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}
