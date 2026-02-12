<script lang="ts">
  let userId = $state("");
  let userPlan: "free_user" | "pro_user" | "ent_user" = $state("free_user");
  let predefinedLimit: PredefinedLimit = $state(null);
  let isLoading = $state(false);
  let shouldStop = $state(false);
  let requestCount = $state(0);
  let requestLogs: RequestLog[] = $state([]);
  let lastStatus: number | null = $state(null);

  const planLimits = {
    free_user: 100,
    pro_user: 200,
    ent_user: 300,
  };

  const getStatusColor = (status: number): string => {
    if (status === 429) return "orange";
    if (status >= 200 && status < 300) return "green";
    return "red";
  };

  const getStatusLabel = (status: number): string => {
    if (status === 429) return "Rate Limited (429)";
    if (status >= 200 && status < 300) return "Success";
    return "Error";
  };

  const handleSubmit = async () => {
    if (!userId.trim()) {
      alert("Please enter a user ID");
      return;
    }

    isLoading = true;
    shouldStop = false;
    for (let i = 0; i < 10; i++) {
      if (shouldStop) break;
      try {
        const response = await fetch("/api/request", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ userPlan, userId }),
        });

        lastStatus = response.status;
        requestCount++;
        requestLogs = [
          {
            id: requestCount,
            timestamp: Date.now(),
            status: response.status,
          },
          ...requestLogs,
        ];
      } catch (error) {
        lastStatus = 0;
        requestCount++;
        requestLogs = [
          {
            id: requestCount,
            timestamp: Date.now(),
            status: 0,
          },
          ...requestLogs,
        ];
      }

      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    isLoading = false;
    shouldStop = false;
  };

  const handleRapidFire = async () => {
    if (!userId.trim()) {
      alert("Please enter a user ID");
      return;
    }

    isLoading = true;
    shouldStop = false;
    const limit = planLimits[userPlan];
    const requestsToSend = Math.ceil(limit * 1.1);

    for (let i = 0; i < requestsToSend; i++) {
      if (shouldStop) break;
      try {
        const response = await fetch("/api/request", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ userPlan, userId }),
        });

        lastStatus = response.status;
        requestCount++;
        requestLogs = [
          {
            id: requestCount,
            timestamp: Date.now(),
            status: response.status,
          },
          ...requestLogs,
        ];
      } catch (error) {
        lastStatus = 0;
        requestCount++;
        requestLogs = [
          {
            id: requestCount,
            timestamp: Date.now(),
            status: 0,
          },
          ...requestLogs,
        ];
      }

      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    isLoading = false;
    shouldStop = false;
  };

  const handleStop = () => {
    shouldStop = true;
  };

  const resetDemo = () => {
    userId = "";
    userPlan = "free_user";
    requestCount = 0;
    requestLogs = [];
    lastStatus = null;
  };
</script>

<div
  class="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-8"
>
  <div class="max-w-2xl mx-auto">
    <div class="mb-12">
      <h1 class="text-5xl font-bold text-white mb-2">Rate Limit Demo</h1>
      <p class="text-slate-400 text-lg">
        Test Cloudflare rate limiting across different user tiers
      </p>
    </div>

    <div
      class="bg-slate-800 rounded-lg shadow-2xl p-8 mb-8 border border-slate-700"
    >
      <div class="space-y-6">
        <div>
          <label
            for="userId"
            class="block text-sm font-semibold text-slate-200 mb-2"
          >
            User ID
          </label>
          <div class="flex gap-3">
            <input
              id="userId"
              type="text"
              bind:value={userId}
              placeholder="Enter your user ID"
              class="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
              disabled={isLoading}
            />
            <button
              onclick={async () => {
                if (!userId.trim()) {
                  alert("Please enter a user ID");
                  return;
                }
                try {
                  const response = await fetch(
                    `/api/kv?userId=${encodeURIComponent(userId)}`,
                    {
                      method: "GET",
                    },
                  );
                  const data = (await response.json()) as {
                    value: number | null;
                  };
                  predefinedLimit = data.value as PredefinedLimit;
                } catch (error) {
                  alert("Error querying KV");
                }
              }}
              disabled={isLoading}
              class="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Query KV
            </button>
            <button
              onclick={async () => {
                if (!userId.trim()) {
                  alert("Please enter a user ID");
                  return;
                }
                try {
                  const response = await fetch("/api/kv", {
                    method: "POST",
                    headers: {
                      "content-type": "application/json",
                    },
                    body: JSON.stringify({ userId, predefinedLimit }),
                  });
                  await response.json();
                  alert("Saved to KV for 1 hour");
                } catch (error) {
                  alert("Error saving to KV");
                }
              }}
              disabled={isLoading}
              class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Save to KV
            </button>
          </div>
        </div>

        <div>
          <label
            for="predefinedLimit"
            class="block text-sm font-semibold text-slate-200 mb-2"
          >
            Predefined Limit
          </label>
          <div class="grid grid-cols-4 gap-3">
            <button
              onclick={() => (predefinedLimit = null)}
              disabled={isLoading}
              class="px-4 py-3 rounded-lg font-semibold transition {predefinedLimit ===
              null
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'} disabled:opacity-50 disabled:cursor-not-allowed"
            >
              None
            </button>
            {#each ["predefined10", "predefined20", "predefined30"] as limit (limit)}
              <button
                onclick={() => (predefinedLimit = limit as PredefinedLimit)}
                disabled={isLoading}
                class="px-4 py-3 rounded-lg font-semibold transition {predefinedLimit ===
                limit
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'} disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {limit} req/min
              </button>
            {/each}
          </div>
        </div>

        <div>
          <label
            for="plan"
            class="block text-sm font-semibold text-slate-200 mb-2"
          >
            User Plan
          </label>
          <div class="grid grid-cols-3 gap-3">
            {#each Object.entries(planLimits) as [plan, limit]}
              <button
                onclick={() =>
                  (userPlan = plan as "free_user" | "pro_user" | "ent_user")}
                disabled={isLoading}
                class="px-4 py-3 rounded-lg font-semibold transition {userPlan ===
                plan
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'} disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {plan.charAt(0).toUpperCase() + plan.slice(1)}
                <div class="text-xs mt-1 opacity-75">
                  {limit}/min
                </div>
              </button>
            {/each}
          </div>
        </div>

        <div class="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
          <p class="text-sm text-slate-300">
            <span class="font-semibold">Current Limit:</span>
            {planLimits[userPlan]} requests per minute
          </p>
        </div>

        <div class="flex gap-3">
          <button
            onclick={isLoading ? handleStop : handleSubmit}
            class="flex-1 px-6 py-3 {isLoading
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-green-600 hover:bg-green-700'} text-white font-semibold rounded-lg transition"
          >
            {isLoading ? "Stop" : "Send 10 Requests"}
          </button>
          <button
            onclick={isLoading ? handleStop : handleRapidFire}
            class="flex-1 px-6 py-3 {isLoading
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-orange-600 hover:bg-orange-700'} text-white font-semibold rounded-lg transition"
          >
            {isLoading ? "Stop" : "Rapid Fire (110% of plan limit)"}
          </button>
          <button
            onclick={resetDemo}
            disabled={isLoading}
            class="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reset
          </button>
        </div>
      </div>
    </div>

    {#if lastStatus !== null}
      <div class="mb-8">
        <div
          class="rounded-lg shadow-2xl p-8 border-2 transition {getStatusColor(
            lastStatus,
          ) === 'green'
            ? 'bg-green-900/20 border-green-500'
            : getStatusColor(lastStatus) === 'orange'
              ? 'bg-orange-900/20 border-orange-500'
              : 'bg-red-900/20 border-red-500'}"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-slate-400 mb-1">Last Response</p>
              <p
                class="text-4xl font-bold {getStatusColor(lastStatus) ===
                'green'
                  ? 'text-green-400'
                  : getStatusColor(lastStatus) === 'orange'
                    ? 'text-orange-400'
                    : 'text-red-400'}"
              >
                {lastStatus}
              </p>
            </div>
            <div class="text-right">
              <p class="text-sm text-slate-400 mb-1">Status</p>
              <p
                class="text-2xl font-semibold {getStatusColor(lastStatus) ===
                'green'
                  ? 'text-green-400'
                  : getStatusColor(lastStatus) === 'orange'
                    ? 'text-orange-400'
                    : 'text-red-400'}"
              >
                {getStatusLabel(lastStatus)}
              </p>
            </div>
          </div>
        </div>
      </div>
    {/if}

    <div class="bg-slate-800 rounded-lg shadow-2xl p-8 border border-slate-700">
      <div class="mb-6">
        <h2 class="text-2xl font-bold text-white mb-2">Request Counter</h2>
        <div class="text-5xl font-bold text-blue-400">{requestCount}</div>
        <p class="text-slate-400 mt-2">Total requests sent</p>
      </div>

      {#if requestLogs.length > 0}
        <div>
          <h3 class="text-lg font-semibold text-white mb-4">Recent Requests</h3>
          <div class="space-y-2 max-h-96 overflow-y-auto">
            {#each requestLogs as log (log.id)}
              <div
                class="flex items-center justify-between p-3 rounded-lg {getStatusColor(
                  log.status,
                ) === 'green'
                  ? 'bg-green-900/30 border border-green-700'
                  : getStatusColor(log.status) === 'orange'
                    ? 'bg-orange-900/30 border border-orange-700'
                    : 'bg-red-900/30 border border-red-700'}"
              >
                <span class="text-slate-300">Request #{log.id}</span>
                <div class="flex items-center gap-3">
                  <span class="text-sm text-slate-400">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span
                    class="px-3 py-1 rounded-full text-sm font-semibold {getStatusColor(
                      log.status,
                    ) === 'green'
                      ? 'bg-green-600 text-white'
                      : getStatusColor(log.status) === 'orange'
                        ? 'bg-orange-600 text-white'
                        : 'bg-red-600 text-white'}"
                  >
                    {log.status}
                  </span>
                </div>
              </div>
            {/each}
          </div>
        </div>
      {:else}
        <p class="text-slate-400 text-center py-8">
          No requests sent yet. Start by sending a request above.
        </p>
      {/if}
    </div>
  </div>
</div>
