const { AndroidConfig, withProjectBuildGradle, withSettingsGradle } = require('expo/config-plugins');

// Gradle's worker limit doesn't cover the Ninja processes compiling Skia.
const skiaBuild = `
subprojects { subproject ->
    if (subproject.name == 'shopify_react-native-skia') {
        subproject.pluginManager.withPlugin('com.android.library') {
            subproject.android.defaultConfig.externalNativeBuild.cmake.arguments(
                '-DCMAKE_JOB_POOLS=skia_compile=2',
                '-DCMAKE_JOB_POOL_COMPILE=skia_compile'
            )
        }
    }
}
`;

module.exports = function withAndroidBuild(config) {
  // Gradle 9 rejects the trailing dot in the launcher name "rusz.".
  withSettingsGradle(config, (project) => {
    project.modResults.contents = AndroidConfig.Name.applyNameSettingsGradle(
      { name: config.slug },
      project.modResults.contents,
    );
    return project;
  });

  return withProjectBuildGradle(config, (project) => {
    if (!project.modResults.contents.includes('CMAKE_JOB_POOL_COMPILE=skia_compile')) {
      project.modResults.contents += skiaBuild;
    }
    return project;
  });
};
