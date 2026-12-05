/* Keep externally added assistant-referral labels out of GearEx URLs.
     Leave app hashes, OAuth callbacks, and unrelated parameters intact. */
  (() => {
    try {
      const url = new URL(window.location.href);
      const entries = Array.from(url.searchParams.entries());
      const isAssistantSource = value => /chatgpt(?:\.com)?|chat\.openai\.com|openai\.com/i.test(value);
      const isReferralKey = name => /^(?:ref|referrer|ref_src|source|via|from)$/i.test(name);
      const assistantCampaign = entries.some(([name, value]) =>
        name.toLowerCase() === 'utm_source' && isAssistantSource(value));
      let changed = false;
      for (const [name, value] of entries) {
        const isCampaignKey = /^utm_/i.test(name);
        if ((assistantCampaign && isCampaignKey) ||
            ((isCampaignKey || isReferralKey(name)) && isAssistantSource(value))) {
          url.searchParams.delete(name);
          changed = true;
        }
      }
      if (changed) {
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }
    } catch (_) {
      // URL hygiene must never interfere with the site's normal functionality.
    }
  })();
