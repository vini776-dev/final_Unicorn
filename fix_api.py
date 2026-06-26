import os
import re

api_file = r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\js\api.js"
with open(api_file, "r", encoding="utf-8") as f:
    content = f.read()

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

content = re.sub(r"  getAll: async \(params = \{\}\) => \{.*?\n  \},", new_getall, content, flags=re.DOTALL)

with open(api_file, "w", encoding="utf-8") as f:
    f.write(content)
print("api.js updated")

