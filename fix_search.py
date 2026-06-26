import os
import re

api_file = r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\js\api.js"
with open(api_file, "r", encoding="utf-8") as f:
    content = f.read()

# Replace getMine back to original if it was modified
original_getmine = """  getMine: async () => {
    try { return await apiFetch('/properties/agent/my'); }
    catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      return { success: true, count: props.length, properties: props.reverse() };
    }
  },"""
content = re.sub(r"  getMine: async \(\) => \{.*?\n  \},", original_getmine, content, flags=re.DOTALL)

# Now replace getAll
original_getall = """  getAll: async (params = {}) => {
    try {
      const q = new URLSearchParams(params).toString();
      return await apiFetch(`/properties${q ? '?' + q : '}`);
    } catch (err) {
      const props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      return { success: true, count: props.length, properties: props.reverse() };
    }
  },"""

new_getall = """  getAll: async (params = {}) => {
    try {
      const q = new URLSearchParams(params).toString();
      return await apiFetch(`/properties${q ? '?' + q : '}`);
    } catch (err) {
      let props = JSON.parse(localStorage.getItem('uvr_mock_properties') || '[]');
      if (params.listingType && params.listingType !== 'all') props = props.filter(p => p.listingType === params.listingType);
      if (params.bhk && params.bhk !== 'all') props = props.filter(p => String(p.bhk) === String(params.bhk));
      if (params.locality) props = props.filter(p => p.locality && p.locality.toLowerCase().includes(params.locality.toLowerCase()));
      if (params.propertyType) props = props.filter(p => p.propertyType === params.propertyType);
      if (params.minPrice) props = props.filter(p => Number(p.price) >= Number(params.minPrice));
      if (params.maxPrice) props = props.filter(p => Number(p.price) <= Number(params.maxPrice));
      if (params.sort === 'price_asc') props.sort((a,b) => Number(a.price) - Number(b.price));
      else if (params.sort === 'price_desc') props.sort((a,b) => Number(b.price) - Number(a.price));
      else props.reverse();
      const page = params.page || 1;
      const limit = params.limit || 9;
      const total = props.length;
      const pages = Math.ceil(total / limit) || 1;
      const start = (page - 1) * limit;
      return { success: true, total, page, pages, properties: props.slice(start, start + limit) };
    }
  },"""
content = content.replace(original_getall, new_getall)

with open(api_file, "w", encoding="utf-8") as f:
    f.write(content)
print("api.js updated")

# Now update listings.html to pushState to URL
listings_file = r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\pages\listings.html"
with open(listings_file, "r", encoding="utf-8") as f:
    l_content = f.read()

# Inside loadProperties
if "const q = new URLSearchParams(params).toString();" not in l_content:
    l_content = l_content.replace(
        "const params = { page, limit: 9 };",
        "const params = { page, limit: 9 };"
    )
    
    # Let's just replace the whole applyFilters to also push to URL
    old_apply = "function applyFilters()  { loadProperties(1); }"
    new_apply = """function applyFilters()  {
    loadProperties(1);
    
    const type = document.querySelector('[data-filter="type"].active')?.dataset.val;
    const loc = document.getElementById('f-location')?.value;
    const urlParams = new URLSearchParams(window.location.search);
    if (type && type !== 'all') urlParams.set('type', type); else urlParams.delete('type');
    if (loc) urlParams.set('locality', loc); else urlParams.delete('locality');
    const newUrl = window.location.pathname + '?' + urlParams.toString();
    window.history.pushState({}, '', newUrl);
  }"""
    l_content = l_content.replace(old_apply, new_apply)

with open(listings_file, "w", encoding="utf-8") as f:
    f.write(l_content)
print("listings.html updated")

