/* A Day Online: site settings.
   Make a new version with configure.html (Download config.js), then replace this file in the repository.
   modules:          departments people can choose, by id (see configure.html for the list)
   hiddenScenarios:  scenarios you've switched off, by name: "general" for the shared ones, or a department id */
window.SITE_CONFIG = {
  "company": "Your Company",
  "emailDomain": "example.com",
  "modules": ["finance", "sales", "manufacturing", "it", "hr", "rd", "slt"],
  "hiddenScenarios": {}
};
