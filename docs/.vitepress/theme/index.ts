import DefaultTheme from 'vitepress/theme';
import { onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRouter } from 'vitepress';
import { enhanceTabs } from './tabs.mjs';
import WorkshopLayout from './WorkshopLayout.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  Layout: WorkshopLayout,
  setup() {
    const router = useRouter();
    const previousAfterRouteChange = router.onAfterRouteChange ?? router.onAfterRouteChanged;
    let mounted = false;
    let cleanup: (() => void) | undefined;
    const enhance = async () => {
      await nextTick();
      if (!mounted) return;
      cleanup?.();
      cleanup = enhanceTabs(document, window);
    };
    const afterRouteChange = async (href: string) => {
      await previousAfterRouteChange?.(href);
      await enhance();
    };
    router.onAfterRouteChange = afterRouteChange;
    onMounted(() => {
      mounted = true;
      void enhance();
    });
    onBeforeUnmount(() => {
      mounted = false;
      cleanup?.();
      if (router.onAfterRouteChange === afterRouteChange) {
        router.onAfterRouteChange = previousAfterRouteChange;
      }
    });
  },
};
