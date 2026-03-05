const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');

/**
 * Extract username from Instagram user object
 * Instagram exports usernames in different formats, so we need to handle both
 */
function extractUsername(item) {
  // Handle different Instagram export formats and nesting
  if (!item) return null;

  // direct string
  if (typeof item === 'string') {
    return item.toLowerCase().trim();
  }

  if (typeof item === 'object') {
    // common direct properties
    if (item.value && typeof item.value === 'string') {
      return item.value.toLowerCase().trim();
    }
    if (item.username && typeof item.username === 'string') {
      return item.username.toLowerCase().trim();
    }
    if (item.name && typeof item.name === 'string') {
      return item.name.toLowerCase().trim();
    }
    // for following, title might be the username
    if (item.title && typeof item.title === 'string' && item.title.trim()) {
      return item.title.toLowerCase().trim();
    }

    // some exports wrap in string_list_data arrays
    if (Array.isArray(item.string_list_data) && item.string_list_data.length > 0) {
      const first = item.string_list_data[0];
      // try value first
      if (first.value && typeof first.value === 'string') {
        return first.value.toLowerCase().trim();
      }
      // if no value, extract from href
      if (first.href && typeof first.href === 'string') {
        const match = first.href.match(/\/_u\/([^/?]+)/);
        if (match) return match[1].toLowerCase().trim();
      }
      // recurse on the first item
      return extractUsername(first);
    }

    // sometimes data is nested under "data"
    if (Array.isArray(item.data) && item.data.length > 0) {
      // take first element and try again
      return extractUsername(item.data[0]);
    }

    // if the object itself has keys whose values are arrays of strings
    for (const key of Object.keys(item)) {
      const val = item[key];
      if (Array.isArray(val) && val.length > 0) {
        const maybe = extractUsername(val[0]);
        if (maybe) return maybe;
      }
    }
  }

  return null;
}

/**
 * Process uploaded ZIP file and analyze Instagram data
 */
async function analyzeInstagramData(filePath) {
  try {
    // Read the ZIP file
    const fileContent = fs.readFileSync(filePath);
    const zip = await JSZip.loadAsync(fileContent);

    let followers = [];
    let following = [];
    const extras = {};

    // Known extra file names we care about (without extension)
    const knownExtras = [
      'blocked_profiles',
      'close_friends',
      'partners_you_can_tag',
      'pending_follow_requests',
      'recently_unfollowed_profiles',
      'recent_follow_requests',
      'removed_suggestions',
      'restricted_profiles'
    ];

    // Iterate through ZIP entries to collect data
    for (const [zipPath, file] of Object.entries(zip.files)) {
      if (file.dir) continue;

      // Normalize path to posix separators so we can safely inspect filenames
      const normalized = zipPath.replace(/\\/g, '/');
      const filename = path.posix.basename(normalized).toLowerCase();

      // Followers files start with "followers" (e.g. followers_1.json, followers.json)
      if (filename.startsWith('followers') && filename.endsWith('.json')) {
        try {
          const content = await file.async('string');
          const data = JSON.parse(content);
          console.log(`Parsed ${filename}:`, typeof data, Array.isArray(data) ? `array of ${data.length}` : 'object');
          let items = [];

          if (Array.isArray(data)) {
            items = data;
          } else if (data && typeof data === 'object') {
            console.log(`Object keys:`, Object.keys(data));
            // try to find an array inside a container object
            if (Array.isArray(data.followers)) {
              items = data.followers;
            } else if (Array.isArray(data.relationships_followers)) {
              items = data.relationships_followers;
            } else {
              // take any array value we can find
              for (const key of Object.keys(data)) {
                if (Array.isArray(data[key])) {
                  console.log(`Found array in key: ${key}, length: ${data[key].length}`);
                  items = data[key];
                  break;
                }
              }
            }
          }

          if (items.length) {
            console.log(`First few items in ${filename}:`, items.slice(0, 3).map(item => JSON.stringify(item)));
            const extracted = items.map(item => {
              const u = extractUsername(item);
              if (!u) console.log(`Failed to extract from:`, JSON.stringify(item));
              return u;
            }).filter(u => u !== null);
            console.log(`Extracted ${extracted.length} usernames from ${filename}`);
            followers = followers.concat(extracted);
          } else {
            console.log(`No items found in ${filename}`);
          }
        } catch (e) {
          console.error(`Error processing ${zipPath}:`, e.message);
        }
        continue; // already handled, skip extras check
      }

      // Following files start with "following" (but aren't in the name of the folder)
      if (filename.startsWith('following') && filename.endsWith('.json')) {
        try {
          const content = await file.async('string');
          const data = JSON.parse(content);
          console.log(`Parsed ${filename}:`, typeof data, Array.isArray(data) ? `array of ${data.length}` : 'object');
          let items = [];

          if (Array.isArray(data)) {
            items = data;
          } else if (data && typeof data === 'object') {
            console.log(`Object keys:`, Object.keys(data));
            if (Array.isArray(data.following)) {
              items = data.following;
            } else if (Array.isArray(data.relationships_following)) {
              items = data.relationships_following;
            } else {
              for (const key of Object.keys(data)) {
                if (Array.isArray(data[key])) {
                  console.log(`Found array in key: ${key}, length: ${data[key].length}`);
                  items = data[key];
                  break;
                }
              }
            }
          }

          if (items.length) {
            console.log(`First few items in ${filename}:`, items.slice(0, 3).map(item => JSON.stringify(item)));
            const extracted = items.map(item => {
              const u = extractUsername(item);
              if (!u) console.log(`Failed to extract from:`, JSON.stringify(item));
              return u;
            }).filter(u => u !== null);
            console.log(`Extracted ${extracted.length} usernames from ${filename}`);
            following = following.concat(extracted);
          } else {
            console.log(`No items found in ${filename}`);
          }
        } catch (e) {
          console.error(`Error processing ${zipPath}:`, e.message);
        }
        continue;
      }

      // Check for extras by exact filename match
      for (const key of knownExtras) {
        if (filename === `${key}.json`) {
          try {
            const content = await file.async('string');
            const data = JSON.parse(content);
            if (Array.isArray(data)) {
              // extract usernames or raw values
              extras[key] = data
                .map(item => {
                  const u = extractUsername(item);
                  return u !== null ? u : null;
                })
                .filter(u => u !== null);
            } else {
              // if it's not an array we just store the raw object for inspection
              extras[key] = data;
            }
          } catch (e) {
            console.error(`Error processing extra file ${zipPath}:`, e.message);
            extras[key] = [];
          }
        }
      }
    }

    // Remove duplicates and create Sets for comparison
    followers = [...new Set(followers)];
    following = [...new Set(following)];

    if (followers.length === 0 || following.length === 0) {
      // if there is no followers/following at all we would normally bail out,
      // however we still want to return extras if they exist so the dashboard
      // can show whatever data is available.
      if (Object.keys(extras).length === 0) {
        // let user know which list is missing for easier debugging
        const missing = [];
        if (followers.length === 0) missing.push('followers');
        if (following.length === 0) missing.push('following');
        throw new Error(`Could not find ${missing.join(' and ')} list(s) in ZIP file`);
      } else {
        console.warn('Followers or following list missing, continuing with extras only');
      }
    }

    // Calculate analytics
    const analytics = calculateAnalytics(followers, following);

    // attach any extra arrays we discovered
    if (Object.keys(extras).length > 0) {
      analytics.lists = analytics.lists || {};
      analytics.lists.extras = extras;
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    return {
      success: true,
      analytics: analytics
    };

  } catch (error) {
    // Clean up on error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    throw {
      status: 400,
      message: `Error processing ZIP: ${error.message}`
    };
  }
}

/**
 * Calculate engagement analytics
 */
function calculateAnalytics(followers, following) {
  const followerSet = new Set(followers);
  const followingSet = new Set(following);

  // Calculate comparisons
  const mutualFollowers = followers.filter(user => followingSet.has(user));
  const notFollowingBack = following.filter(user => !followerSet.has(user));
  const youDontFollowBack = followers.filter(user => !followingSet.has(user));

  // Calculate percentages
  const mutualPercent = followers.length > 0 ? ((mutualFollowers.length / followers.length) * 100).toFixed(2) : 0;
  const engagementRate = followers.length > 0 ? ((mutualFollowers.length / following.length) * 100).toFixed(2) : 0;

  return {
    summary: {
      totalFollowers: followers.length,
      totalFollowing: following.length,
      mutualFollowers: mutualFollowers.length,
      notFollowingBack: notFollowingBack.length,
      youDontFollowBack: youDontFollowBack.length,
      mutualPercent: parseFloat(mutualPercent),
      engagementRate: parseFloat(engagementRate)
    },
    lists: {
      followers: followers.sort(),
      following: following.sort(),
      mutualFollowers: mutualFollowers.sort(),
      notFollowingBack: notFollowingBack.sort(),
      youDontFollowBack: youDontFollowBack.sort()
    }
  };
}

/**
 * Export results to CSV format
 */
function exportToCSV(data, listType) {
  // Simple CSV export - for username lists we provide profile URL, otherwise just JSON
  const header = `Value,Link?\n`;
  const rows = data.map(item => {
    if (typeof item === 'string') {
      return `${item},https://instagram.com/${item}`;
    }
    try {
      return JSON.stringify(item);
    } catch (e) {
      return String(item);
    }
  }).join('\n');
  
  return header + rows;
}

module.exports = {
  analyzeInstagramData,
  calculateAnalytics,
  exportToCSV
};
