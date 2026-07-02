import { LaunchProps, Toast, showHUD, showToast } from "@raycast/api";
import { addChannel } from "./api";
import { getActiveTab } from "./browser";

export default async function AddActiveTab(props: LaunchProps<{ arguments: Arguments.AddActiveTab }>) {
  const tab = await getActiveTab();
  if (!tab) {
    await showHUD("✗ No active browser tab to add");
    return;
  }

  // Animated toast while the request is in flight; final result is a HUD so it
  // stays visible after Raycast closes the window for this no-view command.
  await showToast({ style: Toast.Style.Animated, title: "Subscribing…" });
  try {
    await addChannel({ url: tab.url, profile: props.arguments.profile });
    await showHUD("✓ Channel added to Wytchr");
  } catch (error) {
    await showHUD(`✗ Failed to add — ${error instanceof Error ? error.message : String(error)}`);
  }
}
