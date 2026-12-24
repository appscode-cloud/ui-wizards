const { ref, computed, watch, useOperator, store } = window.vueHelpers || {}

export const useFunc = (model, { akp } = {}) => {
  const { getValue, setDiscriminatorValue, commit, storeGet, discriminator } = useOperator(
    model,
    store.state,
  )

  /********** Initialize Discriminator **************/

  setDiscriminatorValue('repoInitialSelectionStatus', '')
  setDiscriminatorValue('scheduleBackup', 'yes')
  setDiscriminatorValue('backupType', '')
  setDiscriminatorValue('isBackupDataLoaded', false)
  setDiscriminatorValue('backupConfigContext', '')
  setDiscriminatorValue('config', '')
  setDiscriminatorValue('paused', false)
  setDiscriminatorValue('schedule', '')
  setDiscriminatorValue('blueprintEnabled', false)
  setDiscriminatorValue('archiverEnabled', false)

  setDiscriminatorValue('binding', false)
  setDiscriminatorValue('hidePreviewFromWizard', undefined)

  setDiscriminatorValue('/enableMonitoring', false)
  setDiscriminatorValue('/customizeExporter', true)
  setDiscriminatorValue('/env', [])
  setDiscriminatorValue('/valueFromType', 'input')

  // Compute Autoscaler Discriminators
  setDiscriminatorValue('/dbDetails', false)
  setDiscriminatorValue('/topologyMachines', [])
  setDiscriminatorValue('/allowedMachine-standalone-min', '')
  setDiscriminatorValue('/allowedMachine-standalone-max', '')
  setDiscriminatorValue('/allowedMachine-replicaSet-min', '')
  setDiscriminatorValue('/allowedMachine-replicaSet-max', '')
  setDiscriminatorValue('/allowedMachine-shard-min', '')
  setDiscriminatorValue('/allowedMachine-shard-max', '')
  setDiscriminatorValue('/allowedMachine-configServer-min', '')
  setDiscriminatorValue('/allowedMachine-configServer-max', '')
  setDiscriminatorValue('/allowedMachine-mongos-min', '')
  setDiscriminatorValue('/allowedMachine-mongos-max', '')
  setDiscriminatorValue('/allowedMachine-arbiter-min', '')
  setDiscriminatorValue('/allowedMachine-arbiter-max', '')
  setDiscriminatorValue('/allowedMachine-hidden-min', '')
  setDiscriminatorValue('/allowedMachine-hidden-max', '')

  // *************************      common functions ********************************************
  // eslint-disable-next-line no-empty-pattern
  function initMonitoring() {
    const env =
      getValue(model, '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env') || []
    setDiscriminatorValue('/env', env)
    let tempEnv = []
    env.forEach((item) => {
      let radio = ''
      if (item.value) radio = 'input'
      else if (item.valueFrom && item.valueFrom.configMapKeyRef) radio = 'configMap'
      else if (item.valueFrom && item.valueFrom.secretKeyRef) radio = 'secret'
      tempEnv.push({ ...item, temp: { valueFromType: radio } })
    })
    setDiscriminatorValue('/env', tempEnv)
  }

  function isEqualToModelPathValue(value, modelPath) {
    const modelPathValue = getValue(model, modelPath)
    // watchDependency('model#' + modelPath)
    return modelPathValue === value
  }

  async function getResources(group, version, resource) {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')

    try {
      const resp = await akp.resources.list({
        owner,
        cluster,
        group,
        version,
        resource,
        filter: { items: { metadata: { name: null } } },
      })

      const resources = resp?.items || []
      resources.map((item) => {
        const name = (item.metadata && item.metadata.name) || ''
        item.text = name
        item.value = name
        return true
      })
      return resources
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function isConfigMapTypeValueFrom() {
    const valueFrom = getValue(discriminator, '/valueFrom')
    return !!(valueFrom && valueFrom.configMapKeyRef)
  }

  function isSecretTypeValueFrom() {
    const valueFrom = getValue(discriminator, '/valueFrom')
    return !!(valueFrom && valueFrom.secretKeyRef)
  }

  function onValueFromChange() {
    const valueFrom = getValue(discriminator, '/valueFromType')
    if (valueFrom === 'input') {
      if (isConfigMapTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/configMapKeyRef',
          value: true,
        })
      if (isSecretTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/secretKeyRef',
          value: true,
        })
    } else if (valueFrom === 'secret') {
      if (!isSecretTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/secretKeyRef',
          value: false,
        })
      if (isConfigMapTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/configMapKeyRef',
          value: true,
        })
    } else if (valueFrom === 'configMap') {
      if (!isConfigMapTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/configMapKeyRef',
          value: false,
        })
      if (isSecretTypeValueFrom())
        commit('wizard/model$update', {
          path: 'temp/valueFrom/secretKeyRef',
          value: true,
        })
    }
  }

  function isEqualToTemp(value, index) {
    //watchDependency('discriminator#/valueFromType')
    const valueFrom = getValue(discriminator, `/env/${index}/temp/valueFromType`)
    return valueFrom === value
  }

  // function isEqualToValueFromType(index, value) {
  //   //watchDependency('discriminator#/valueFromType')
  //   // const valueFrom = getValue(discriminator, '/valueFromType')
  //   const valueFrom = getValue(
  //     model,
  //     '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env',
  //   )
  //   return valueFrom[index].valueFromType === value
  // }

  async function getNamespacedResourceList(storeGet, { namespace, group, version, resource }) {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')

    let ans = []
    try {
      const resp = await akp.resources.list({
        owner,
        cluster,
        group,
        version,
        resource,
        namespace,
        filter: { items: { metadata: { name: null }, type: null } },
      })

      const items = resp?.items || []
      ans = items
    } catch (e) {
      console.log(e)
    }

    return ans
  }

  async function resourceNames(group, version, resource) {
    const namespace = getValue(model, '/metadata/release/namespace')
    // watchDependency('model#/metadata/release/namespace')

    let resources = await getNamespacedResourceList(storeGet, {
      namespace,
      group,
      version,
      resource,
    })

    if (resource === 'secrets') {
      resources = resources.filter((item) => {
        const validType = ['Opaque']
        return validType.includes(item.type)
      })
    }

    return resources.map((resource) => {
      const name = (resource.metadata && resource.metadata.name) || ''
      return {
        text: name,
        value: name,
      }
    })
  }

  // ************************* Basic Info **********************************************
  // ************************* Auth Secret Field ******************************************
  // ********************* Database Mode ***********************
  let storageClassList = []
  // ************************** TLS ******************************88

  /****** Monitoring *********/

  function showMonitoringSection() {
    // watchDependency('discriminator#/enableMonitoring')
    const configureStatus = getValue(discriminator, '/enableMonitoring')
    return configureStatus
  }

  function onEnableMonitoringChange() {
    const configureStatus = getValue(discriminator, '/enableMonitoring')
    if (configureStatus) {
      commit('wizard/model$update', {
        path: '/resources/kubedbComMongoDB/spec/monitor',
        value: {},
        force: true,
      })
    } else {
      commit('wizard/model$delete', '/resources/kubedbComMongoDB/spec/monitor')
    }

    // update alert value depend on monitoring profile
    commit('wizard/model$update', {
      path: '/form/alert/enabled',
      value: configureStatus ? 'warning' : 'none',
      force: true,
    })
  }

  function showCustomizeExporterSection() {
    // watchDependency('discriminator#/customizeExporter')
    const configureStatus = getValue(discriminator, '/customizeExporter')
    return configureStatus
  }

  function onCustomizeExporterChange() {
    const configureStatus = getValue(discriminator, '/customizeExporter')
    if (configureStatus) {
      commit('wizard/model$update', {
        path: '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter',
        value: {},
        force: true,
      })
    } else {
      commit('wizard/model$delete', '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter')
    }
  }

  // ********************************* Initialization & Backup *************************************

  const stashAppscodeComRestoreSession_init = {
    spec: {
      repository: {
        name: '',
      },
      rules: [
        {
          snapshots: ['latest'],
        },
      ],
      target: {
        ref: {
          apiVersion: 'appcatalog.appscode.com/v1alpha1',
          kind: 'AppBinding',
          name: '',
        },
      },
    },
  }
  const initScript = {
    scriptPath: '',
    secret: {
      secretName: '',
    },
  }
  const stashAppscodeComRepository_init_repo = {
    spec: {
      backend: {
        gcs: {
          bucket: '',
          prefix: '',
        },
        storageSecretName: '',
      },
    },
  }
  const stashAppscodeComRepository_repo = {
    spec: {
      backend: {
        gcs: {
          bucket: '',
          prefix: '',
        },
        storageSecretName: '',
      },
    },
  }
  const restoreSessionInitRunTimeSettings = {
    container: {
      resources: {
        requests: {
          cpu: '',
          memory: '',
        },
        limits: {
          cpu: '',
          memory: '',
        },
      },
      nice: {
        adjustment: null,
      },
      ionice: {
        class: null,
        classData: null,
      },
      securityContext: {
        privileged: false,
        runAsNonRoot: false,
        runAsUser: null,
        runAsGroup: null,
        seLinuxOptions: {
          level: '',
          role: '',
          type: '',
          user: '',
        },
      },
      env: [],
      envFrom: [],
    },
    pod: {
      serviceAccountName: '',
      imagePullSecrets: [],
      securityContext: {
        fsGroup: null,
        runAsNonRoot: false,
        runAsUser: null,
        runAsGroup: null,
        seLinuxOptions: {
          level: '',
          role: '',
          type: '',
          user: '',
        },
      },
    },
  }

  const stashAppscodeComBackupConfiguration = {
    spec: {
      repository: {
        name: '',
      },
      retentionPolicy: {
        keepLast: 5,
        name: 'keep-last-5',
        prune: true,
      },
      schedule: '*/5 * * * *',
      target: {
        ref: {
          apiVersion: 'appcatalog.appscode.com/v1alpha1',
          kind: 'AppBinding',
          name: '',
        },
      },
    },
  }

  // // for script
  // for stash backup
  // /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  // FOR Backup Configuration

  // schedule backup

  // backup form
  function showBackupForm() {
    const scheduleBackup = getValue(discriminator, '/scheduleBackup')
    // watchDependency('discriminator#/scheduleBackup')
    if (scheduleBackup === 'yes') return true
    else return false
  }

  // backup configuration form
  // restore session repository
  // backup config repository
  function onInputChangeSchedule(modelPath, discriminatorName) {
    const value = getValue(discriminator, `/${discriminatorName}`)
    const session = getValue(model, modelPath) || []
    if (session.length) {
      session[0].scheduler.schedule = value
      commit('wizard/model$update', {
        path: modelPath,
        value: session,
        force: true,
      })
    }
  }

  function getDefaultSchedule(modelPath) {
    // watchDependency('discriminator#/config')
    const config = getValue(discriminator, '/config') // only for computed behaviour
    const session = getValue(model, modelPath)
    return session?.length ? session[0]?.scheduler.schedule : ''
  }

  // restructure backup modal

  let initialModel = {}
  let isBackupOn = false
  let isBackupOnModel = false
  let dbResource = {}
  let initialDbMetadata = {}
  let backupConfigurationsFromStore = {}
  let valuesFromWizard = {
    apiVersion: 'core.kubestash.com/v1alpha1',
    kind: 'BackupConfiguration',
    metadata: {
      name: 'mongodb',
      namespace: 'demo',
    },
    spec: {
      backends: [
        {
          name: 'mongodb-backend',
          retentionPolicy: {
            name: 'mongodb-retention-policy',
            namespace: 'demo',
          },
          storageRef: {
            name: 'mongodb-storage',
            namespace: 'demo',
          },
        },
      ],
      sessions: [
        {
          addon: {
            jobTemplate: {
              spec: {
                containerSecurityContext: {
                  allowPrivilegeEscalation: false,
                  capabilities: {
                    drop: ['ALL'],
                  },
                  runAsGroup: 0,
                  runAsNonRoot: true,
                  runAsUser: 999,
                  seccompProfile: {
                    type: 'RuntimeDefault',
                  },
                },
                nodeSelector: {
                  'kubernetes.io/os': 'linux',
                },
              },
            },
            name: 'mongodb-addon',
            tasks: [
              {
                name: 'logical-backup',
              },
            ],
          },
          name: 'mongodb-frequent-backup',
          repositories: [
            {
              backend: 'mongodb-backend',
              directory: '/mongodb-repo',
              encryptionSecret: {
                name: 'mongodb-encryption-secret',
                namespace: 'demo',
              },
              name: 'mongodb-repo',
            },
          ],
          scheduler: {
            failedJobsHistoryLimit: 4,
            jobTemplate: {
              backoffLimit: 2,
              template: {
                spec: {
                  containerSecurityContext: {
                    allowPrivilegeEscalation: false,
                    capabilities: {
                      drop: ['ALL'],
                    },
                    runAsGroup: 0,
                    runAsNonRoot: true,
                    runAsUser: 999,
                    seccompProfile: {
                      type: 'RuntimeDefault',
                    },
                  },
                  nodeSelector: {
                    'kubernetes.io/os': 'linux',
                  },
                },
              },
            },
            schedule: '0 */2 * * *',
            successfulJobsHistoryLimit: 2,
          },
          sessionHistoryLimit: 3,
        },
      ],
      target: {
        apiGroup: 'kubedb.com',
        kind: 'MongoDB',
        name: 'mongodb',
        namespace: 'demo',
      },
    },
  }
  let initialArchiver = {}
  let isArchiverAvailable = false
  let archiverObjectToCommit = {}

  async function initBackupData() {
    // set initial model for further usage
    initialModel = getValue(model, '/resources/coreKubestashComBackupConfiguration')
    isBackupOnModel = !!initialModel

    // check db backup is enabled or not
    backupConfigurationsFromStore = storeGet('/backup/backupConfigurations')
    const configs = objectCopy(backupConfigurationsFromStore)
    const { name, cluster, user, group, resource, spoke } = storeGet('/route/params')
    const namespace = storeGet('/route/query/namespace')
    const kind = storeGet('/resource/layout/result/resource/kind')
    dbResource = getValue(model, '/resources/kubedbComMongoDB')
    initialDbMetadata = objectCopy(dbResource.metadata)
    initialArchiver = dbResource.spec?.archiver ? objectCopy(dbResource.spec?.archiver) : undefined

    // get values.yaml to populate data when backup-config is being created

    // check storageclass archiver annotation
    if (initialArchiver) {
      isArchiverAvailable = true
    } else {
      const storageClassName = dbResource?.spec?.storage?.storageClassName
      try {
        const resp = await akp.resources.get({
          owner: user,
          cluster,
          group: 'storage.k8s.io',
          version: 'v1',
          resource: 'storageclasses',
          name: storageClassName,
        })
        const archAnnotation = resp?.metadata?.annotations
        const annotationKeyToFind = `${resource}.${group}/archiver`
        if (archAnnotation[annotationKeyToFind]) {
          isArchiverAvailable = true
          archiverObjectToCommit = {
            ref: {
              name: archAnnotation[annotationKeyToFind],
              namespace: 'kubedb',
            },
          }
        }
      } catch (e) {
        console.log(e)
      }
    }

    // check config with metadata name first
    let config = configs?.find(
      (item) =>
        item.metadata?.name === name &&
        item.spec?.target?.name === name &&
        item.spec?.target?.namespace === namespace &&
        item.spec?.target?.kind === kind &&
        item.spec?.target?.apiGroup === group,
    )

    // check config without metadata name if not found with metadata name
    if (!config)
      config = configs?.find(
        (item) =>
          item.spec?.target?.name === name &&
          item.spec?.target?.namespace === namespace &&
          item.spec?.target?.kind === kind &&
          item.spec?.target?.apiGroup === group,
      )

    // set backup switch here
    isBackupOn = !!config

    // set initial data from stash-presets
    const stashPreset = storeGet('/backup/stashPresets')
    if (stashPreset) {
      const { retentionPolicy, encryptionSecret, schedule, storageRef } = stashPreset

      const tempBackends = valuesFromWizard.spec?.backends
      tempBackends[0]['storageRef'] = storageRef
      tempBackends[0]['retentionPolicy'] = retentionPolicy
      valuesFromWizard.spec['backends'] = tempBackends

      const tempSessions = valuesFromWizard.spec?.sessions
      const tempRepositories = valuesFromWizard.spec?.sessions[0]?.repositories
      tempRepositories[0]['encryptionSecret'] = encryptionSecret
      tempRepositories[0].name = name
      tempRepositories[0]['directory'] = `${namespace}/${name}`

      tempSessions[0]['repositories'] = tempRepositories
      tempSessions[0]['scheduler']['schedule'] = schedule
      valuesFromWizard.spec['sessions'] = tempSessions
    }

    const apiGroup = storeGet('/route/params/group')
    valuesFromWizard.spec['target'] = { name, namespace, apiGroup, kind }
    const labels = dbResource.metadata?.labels
    valuesFromWizard['metadata'] = {
      name: `${name}-${Math.floor(Date.now() / 1000)}`,
      namespace,
      labels,
    }

    setDiscriminatorValue('isBackupDataLoaded', true)
  }

  function isBackupDataLoadedTrue() {
    // watchDependency('discriminator#/isBackupDataLoaded')
    return !!getValue(discriminator, '/isBackupDataLoaded')
  }

  function setBackupType() {
    return 'BackupConfig'
  }

  function getTypes() {
    const arr = [
      {
        description: 'Create, Delete or Modify BackupConfig',
        text: 'BackupConfig',
        value: 'BackupConfig',
      },
      {
        description: 'Enable/Disable BackupBlueprint',
        text: 'BackupBlueprint',
        value: 'BackupBlueprint',
      },
    ]

    if ((dbResource?.spec?.replicaSet || dbResource?.spec?.shardTopology) && isArchiverAvailable) {
      arr.push({
        description: 'Enable/Disable Archiver',
        text: 'Archiver',
        value: 'Archiver',
      })
    }
    return arr
  }

  function onBackupTypeChange() {
    const type = getValue(discriminator, '/backupType')
    commit('wizard/model$update', {
      path: '/backupType',
      value: type,
      force: true,
    })
    if (!isBackupOnModel) {
      commit('wizard/model$delete', '/resources/coreKubestashComBackupConfiguration')
    } else {
      commit('wizard/model$update', {
        path: '/resources/coreKubestashComBackupConfiguration',
        value: objectCopy(initialModel),
        force: true,
      })
    }
    commit('wizard/model$delete', '/context')
    commit('wizard/model$update', {
      path: '/resources/kubedbComMongoDB',
      value: objectCopy(dbResource),
      force: true,
    })
  }

  function isBackupType(type) {
    // watchDependency('discriminator#/backupType')
    const selectedType = getValue(discriminator, '/backupType')

    return selectedType === type
  }

  function setBlueprintSwitch() {
    const annotations = initialDbMetadata?.annotations

    return !!(
      annotations['blueprint.kubestash.com/name'] &&
      annotations['blueprint.kubestash.com/namespace']
    )
  }

  function onBlueprintChange() {
    const blueprintSwitch = getValue(discriminator, '/blueprintEnabled')
    if (blueprintSwitch) addLabelAnnotation(commit, storeGet, 'annotations')
    else deleteLabelAnnotation(commit, 'annotations')
  }

  function setArchiverSwitch() {
    const archiver = dbResource?.spec?.archiver
    return !!archiver
  }

  function onArchiverChange() {
    const archiverSwitch = getValue(discriminator, '/archiverEnabled')
    const path = 'resources/kubedbComMongoDB/spec/archiver'
    if (archiverSwitch) {
      commit('wizard/model$update', {
        path: path,
        value: initialArchiver ? initialArchiver : archiverObjectToCommit,
      })
    } else {
      commit('wizard/model$delete', path)
    }
  }

  function addLabelAnnotation(commit, storeGet, type) {
    const obj = objectCopy(initialDbMetadata[type])

    if (type === 'annotations') {
      const kind = storeGet('/resource/layout/result/resource/kind')
      obj['blueprint.kubestash.com/name'] = 'kubedb'
      obj['blueprint.kubestash.com/namespace'] = `${kind.toLowerCase()}-blueprint`
    } else {
      obj['kubedb.com/archiver'] = 'true'
    }

    commit('wizard/model$update', {
      path: `/resources/kubedbComMongoDB/metadata/${type}`,
      value: obj,
      force: true,
    })
  }

  function deleteLabelAnnotation(commit, type) {
    const obj = initialDbMetadata[type]

    if (type === 'annotations') {
      delete obj['blueprint.kubestash.com/name']
      delete obj['blueprint.kubestash.com/namespace']
    } else delete obj['kubedb.com/archiver']

    commit('wizard/model$update', {
      path: `/resources/kubedbComMongoDB/metadata/${type}`,
      value: obj,
      force: true,
    })
  }

  function getContext() {
    if (isBackupOn) return ['Create', 'Delete', 'Modify']
    return ['Create']
  }

  function onContextChange() {
    const context = getValue(discriminator, '/backupConfigContext')
    commit('wizard/model$update', {
      path: '/context',
      value: context,
      force: true,
    })
    if (context === 'Create') {
      commit('wizard/model$update', {
        path: '/resources/coreKubestashComBackupConfiguration',
        value: valuesFromWizard,
        force: true,
      })
    }
    if (context === 'Delete') setDiscriminatorValue('hidePreviewFromWizard', true)
    else setDiscriminatorValue('hidePreviewFromWizard', undefined)
  }

  function getConfigList() {
    const configs = objectCopy(backupConfigurationsFromStore)
    const { name, group } = storeGet('/route/params')
    const namespace = storeGet('/route/query/namespace')
    const kind = storeGet('/resource/layout/result/resource/kind')
    const filteredList = configs?.filter(
      (item) =>
        item.spec?.target?.name === name &&
        item.spec?.target?.namespace === namespace &&
        item.spec?.target?.kind === kind &&
        item.spec?.target?.apiGroup === group,
    )
    const list = filteredList?.map((ele) => ele.metadata.name)
    return list
  }

  function onConfigChange() {
    const configName = getValue(discriminator, '/config')
    const configs = objectCopy(backupConfigurationsFromStore)
    const configDetails = configs?.find((item) => item?.metadata?.name === configName)

    commit('wizard/model$update', {
      path: '/resources/coreKubestashComBackupConfiguration',
      value: configDetails,
      force: true,
    })
  }

  function showPause() {
    // watchDependency('discriminator#/backupConfigContext')
    // watchDependency('discriminator#/config')
    const contex = getValue(discriminator, '/backupConfigContext')
    const configName = getValue(discriminator, '/config')
    return !!configName && contex === 'Modify'
  }

  function setPausedValue() {
    const backupConfig = storeGet('backup/backupConfigurations') || []
    const selectedConfigName = getValue(discriminator, '/config')
    const namespace = storeGet('/route/query/namespace')
    const selectedConfig = backupConfig.find(
      (item) => item.metadata.name === selectedConfigName && item.metadata.namespace === namespace,
    )
    return !!selectedConfig?.spec?.paused
  }

  function showConfigList() {
    // watchDependency('discriminator#/backupConfigContext')
    const contex = getValue(discriminator, '/backupConfigContext')
    return contex === 'Modify' || contex === 'Delete'
  }

  function showSchedule() {
    // watchDependency('discriminator#/backupConfigContext')
    // watchDependency('discriminator#/config')
    const configName = getValue(discriminator, '/config')
    const contex = getValue(discriminator, '/backupConfigContext')
    if (contex === 'Create') return true
    else if (contex === 'Delete') return false
    else return !!configName
  }

  // backup blueprint form
  function isValueExistInModel(path) {
    const modelValue = getValue(model, path)
    return !!modelValue
  }

  function onNamespaceChange({ commit, model, getValue }) {
    const namespace = getValue(model, '/metadata/release/namespace')
    const agent = getValue(model, '/resources/kubedbComMongoDB/spec/monitor/agent')
    if (agent === 'prometheus.io') {
      commit('wizard/model$update', {
        path: '/resources/monitoringCoreosComServiceMonitor/spec/namespaceSelector/matchNames',
        value: [namespace],
        force: true,
      })
    }
  }

  function onLabelChange({ commit, model, getValue }) {
    const labels = getValue(model, '/resources/kubedbComMongoDB/spec/metadata/labels')

    const agent = getValue(model, '/resources/kubedbComMongoDB/spec/monitor/agent')

    if (agent === 'prometheus.io') {
      commit('wizard/model$update', {
        path: '/resources/monitoringCoreosComServiceMonitor/spec/selector/matchLabels',
        value: labels,
        force: true,
      })
    }
  }

  function returnFalse() {
    return false
  }

  function onAgentChange() {
    const agent = getValue(model, '/resources/kubedbComMongoDB/spec/monitor/agent')
    if (agent === 'prometheus.io') {
      commit('wizard/model$update', {
        path: '/resources/monitoringCoreosComServiceMonitor/spec/endpoints',
        value: [],
        force: true,
      })

      onNamespaceChange({ commit, model, getValue })
      onLabelChange({ commit, model, getValue })
    } else {
      commit('wizard/model$delete', '/resources/monitoringCoreosComServiceMonitor')
    }
  }

  /*************************************  Database Secret Section ********************************************/

  // eslint-disable-next-line no-empty-pattern
  // eslint-disable-next-line no-empty-pattern
  async function getSecrets() {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    const namespace = getValue(model, '/metadata/release/namespace')
    // watchDependency('model#/metadata/release/namespace')

    try {
      const resp = await akp.resources.list({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        filter: { items: { metadata: { name: null }, type: null } },
      })

      const secrets = resp?.items || []

      const filteredSecrets = secrets.filter((item) => {
        const validType = ['Opaque']
        return validType.includes(item.type)
      })

      filteredSecrets.map((item) => {
        const name = (item.metadata && item.metadata.name) || ''
        item.text = name
        item.value = name
        return true
      })
      return filteredSecrets
    } catch (e) {
      console.log(e)
      return []
    }
  }

  async function getSecretKeys(index) {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    // const namespace = getValue(reusableElementCtx, '/dataContext/namespace') // not supported
    const namespace = getValue(model, '/metadata/release/namespace')
    const secretName = getValue(
      model,
      `/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env/${index}/valueFrom/secretKeyRef/name`,
    )

    // watchDependency('data#/namespace')
    // watchDependency('rootModel#/valueFrom/secretKeyRef/name')

    if (!secretName) return []

    try {
      const resp = await akp.resources.get({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'secrets',
        namespace,
        name: secretName,
      })

      const secret = resp?.data || {}

      const secretKeys = Object.keys(secret).map((item) => ({
        text: item,
        value: item,
      }))

      return secretKeys
    } catch (e) {
      console.log(e)
      return []
    }
  }

  //////////////////////////////////////// Service Monitor //////////////////////////////////////////////////////

  //////////////////// service monitor ///////////////////

  //////////////////// custom config /////////////////
  //////////////////// custom config for sharded topology /////////////////

  //////////////////// Autoscaler /////////////////

  let autoscaleType = ''
  let dbDetails = {}
  function isKubedb() {
    return !!storeGet('/route/params/actions')
  }

  function showOpsRequestOptions() {
    if (isKubedb() === true) return true
    // watchDependency('model#/spec/databaseRef/name')
    return (
      !!getValue(model, '/spec/databaseRef/name') && !!getValue(discriminator, '/autoscalingType')
    )
  }
  let instance = {}
  let showStoragememory = false
  async function getDbDetails() {
    const annotations = getValue(
      model,
      '/resources/autoscalingKubedbComMongoDBAutoscaler/metadata/annotations',
    )
    instance = annotations?.['kubernetes.io/instance-type']
    const owner = storeGet('/route/params/user') || ''
    const cluster = storeGet('/route/params/cluster') || ''

    const namespace =
      storeGet('/route/query/namespace') || getValue(model, '/metadata/namespace') || ''
    const name = storeGet('/route/params/name') || getValue(model, '/spec/databaseRef/name') || ''

    if (namespace && name) {
      try {
        const resp = await akp.resources.get({
          owner,
          cluster,
          group: 'kubedb.com',
          version: 'v1alpha2',
          resource: 'mongodbs',
          namespace,
          name,
        })
        dbDetails = resp || {}
        showStoragememory = dbDetails?.spec?.storageEngine === 'inMemory'
        setDiscriminatorValue('/dbDetails', true)
      } catch (e) {
        console.log(e)
      }
    }

    commit('wizard/model$update', {
      path: `/metadata/release/name`,
      value: name,
      force: true,
    })
    commit('wizard/model$update', {
      path: `/metadata/release/namespace`,
      value: namespace,
      force: true,
    })
    commit('wizard/model$update', {
      path: `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/databaseRef/name`,
      value: name,
      force: true,
    })
    commit('wizard/model$update', {
      path: `/resources/autoscalingKubedbComMongoDBAutoscaler/metadata/labels`,
      value: dbDetails.metadata.labels,
      force: true,
    })
  }

  function showStorageMemoryOption() {
    return showStoragememory
  }

  function mongoTypeEqualsTo(mongoType, type) {
    // watchDependency('discriminator#/dbDetails')
    autoscaleType = type
    const dbDetailsSuccess = getValue(discriminator, '/dbDetails')

    if (!dbDetailsSuccess) return false

    const { spec } = dbDetails || {}
    const { shardTopology, replicaSet } = spec || {}
    let verd = ''
    if (shardTopology) verd = 'sharded'
    else {
      if (replicaSet) verd = 'replicaSet'
      else verd = 'standalone'
    }
    clearSpecModel(verd)
    return mongoType === verd
  }

  function clearSpecModel(dbtype) {
    if (dbtype === 'standalone') {
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/replicaSet`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/shard`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/mongos`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/configServer`,
      )
    } else if (dbtype === 'replicaSet') {
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/standalone`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/shard`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/mongos`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/configServer`,
      )
    } else if (dbtype === 'sharded') {
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/standalone`,
      )
      commit(
        'wizard/model$delete',
        `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${autoscaleType}/replicaSet`,
      )
    }
  }
  async function getConfigMapKeys(index) {
    const owner = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    // const namespace = getValue(reusableElementCtx, '/dataContext/namespace') // not supported
    const namespace = getValue(model, '/metadata/release/namespace')
    const configMapName = getValue(
      model,
      `/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env/${index}/valueFrom/configMapKeyRef/name`,
    )

    // watchDependency('data#/namespace')
    // watchDependency('rootModel#/valueFrom/configMapKeyRef/name')

    if (!configMapName) return []

    try {
      const resp = await akp.resources.get({
        owner,
        cluster,
        group: 'core',
        version: 'v1',
        resource: 'configmaps',
        namespace,
        name: configMapName,
      })

      const configMaps = resp?.data || {}

      const configMapKeys = Object.keys(configMaps).map((item) => ({
        text: item,
        value: item,
      }))

      return configMapKeys
    } catch (e) {
      console.log(e)
      return []
    }
  }
  async function fetchNodeTopology() {
    const owner = storeGet('/route/params/user') || ''
    const cluster = storeGet('/route/params/cluster') || ''
    try {
      const resp = await akp.resources.list({
        owner,
        cluster,
        group: 'node.k8s.appscode.com',
        version: 'v1alpha1',
        resource: 'nodetopologies',
      })
      const list = resp?.items || []
      const mappedList = list.map((item) => {
        const name = (item.metadata && item.metadata.name) || ''
        return name
      })
      return mappedList
    } catch (e) {
      console.log(e)
    }
    return []
  }

  function isNodeTopologySelected() {
    // watchDependency(
    //   'model#/resources/autoscalingKubedbComMongoDBAutoscaler/spec/compute/nodeTopology/name',
    // )
    const nodeTopologyName =
      getValue(
        model,
        '/resources/autoscalingKubedbComMongoDBAutoscaler/spec/compute/nodeTopology/name',
      ) || ''
    return !!nodeTopologyName.length
  }

  function setControlledResources(type) {
    const list = ['cpu', 'memory']
    const path = `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${type}/controlledResources`
    commit('wizard/model$update', {
      path: path,
      value: list,
      force: true,
    })
    return list
  }

  function setTrigger(path) {
    let value = getValue(model, `/resources/${path}`)
    return value === 'On'
  }

  function onTriggerChange(type) {
    const trigger = getValue(discriminator, `/${type}/trigger`)
    const commitPath = `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/${type}/trigger`

    commit('wizard/model$update', {
      path: commitPath,
      value: trigger ? 'On' : 'Off',
      force: true,
    })
  }

  function setApplyToIfReady() {
    return 'IfReady'
  }

  function setMetadata() {
    const dbname = storeGet('/route/params/name') || ''
    const namespace = storeGet('/route/query/namespace') || ''
    const isKube = !!storeGet('/route/params/actions')
    if (isKube) {
      commit('wizard/model$update', {
        path: '/metadata/release/name',
        value: dbname,
        force: true,
      })
      commit('wizard/model$update', {
        path: '/metadata/release/namespace',
        value: namespace,
        force: true,
      })
    }
  }

  function handleUnit(path, type = 'bound') {
    let value = getValue(model, `/resources/${path}`)
    if (type === 'scalingRules') {
      const updatedValue = []
      value?.forEach((ele) => {
        let appliesUpto = ele['appliesUpto']
        let threshold = ele['threshold']
        if (appliesUpto && !isNaN(appliesUpto)) {
          appliesUpto += 'Gi'
        }
        if (!isNaN(threshold)) {
          threshold += 'pc'
        }
        updatedValue.push({ threshold, appliesUpto })
      })
      if (JSON.stringify(updatedValue) !== JSON.stringify(value)) {
        commit('wizard/model$update', {
          path: `/resources/${path}`,
          value: updatedValue,
          force: true,
        })
      }
    } else {
      if (!isNaN(value)) {
        value += 'Gi'
        commit('wizard/model$update', {
          path: `/resources/${path}`,
          value: value,
          force: true,
        })
      }
    }
  }

  function objectCopy(obj) {
    const temp = JSON.stringify(obj)
    return JSON.parse(temp)
  }

  function isBindingAlreadyOn() {
    const value = getValue(model, '/resources')
    const keys = Object.keys(value)
    const isExposeBinding = !!keys.find((str) => str === 'catalogAppscodeComMongoDBBinding')
    return isExposeBinding
  }

  function addOrRemoveBinding() {
    const value = getValue(discriminator, `/binding`)
    const dbName = getValue(model, '/metadata/release/name')
    const dbNamespace = getValue(model, '/metadata/release/namespace')
    const labels = getValue(model, '/resources/kubedbComMongoDB/metadata/labels')
    const bindingValues = {
      apiVersion: 'catalog.appscode.com/v1alpha1',
      kind: 'MongoDBBinding',
      metadata: {
        labels,
        name: dbName,
        namespace: dbNamespace,
      },
      spec: {
        sourceRef: {
          name: dbName,
          namespace: dbNamespace,
        },
      },
    }

    if (value) {
      commit('wizard/model$update', {
        path: '/resources/catalogAppscodeComMongoDBBinding',
        value: bindingValues,
        force: true,
      })
    } else {
      commit('wizard/model$delete', '/resources/catalogAppscodeComMongoDBBinding')
    }
  }

  function getOpsRequestUrl(reqType) {
    const cluster = storeGet('/route/params/cluster')
    const domain = storeGet('/domain') || ''
    const owner = storeGet('/route/params/user')
    const dbname = getValue(model, '/metadata/release/name')
    const group = getValue(model, '/metadata/resource/group')
    const kind = getValue(model, '/metadata/resource/kind')
    const namespace = getValue(model, '/metadata/release/namespace')
    const resource = getValue(model, '/metadata/resource/name')
    const version = getValue(model, '/metadata/resource/version')
    const routeRootPath = storeGet('/route/path')
    const pathPrefix = `${domain}/db${routeRootPath}`
    const pathSplit = pathPrefix.split('/').slice(0, -1).join('/')
    const pathConstructedForKubedb = pathSplit + `/${reqType.toLowerCase()}?namespace=${namespace}`

    const isKube = !!storeGet('/route/params/actions')

    if (isKube) return pathConstructedForKubedb
    else
      return `${domain}/console/${owner}/kubernetes/${cluster}/ops.kubedb.com/v1alpha1/mongodbopsrequests/create?name=${dbname}&namespace=${namespace}&group=${group}&version=${version}&resource=${resource}&kind=${kind}&page=operations&requestType=VerticalScaling`
  }

  async function fetchTopologyMachines() {
    const annotations = getValue(
      model,
      '/resources/autoscalingKubedbComMongoDBAutoscaler/metadata/annotations',
    )
    const instance = annotations['kubernetes.io/instance-type']

    const user = storeGet('/route/params/user')
    const cluster = storeGet('/route/params/cluster')
    if (instance) {
      try {
        const resp = await akp.resources.get({
          owner: user,
          cluster,
          group: 'node.k8s.appscode.com',
          version: 'v1alpha1',
          resource: 'nodetopologies',
          name: 'kubedb-ui-machine-profiles',
        })

        const nodeGroups = resp?.spec?.nodeGroups || []
        setDiscriminatorValue('/topologyMachines', nodeGroups)
        // return nodeGroups
      } catch (e) {
        console.log(e)
        // return []
        setDiscriminatorValue('/topologyMachines', [])
      }
    }
  }

  function setAllowedMachine(type, minmax) {
    let parsedInstance = {}
    try {
      if (instance) parsedInstance = JSON.parse(instance)
    } catch (e) {
      console.log(e)
      parsedInstance = {}
    }

    const machine = parsedInstance[type] || ''
    const mx = machine?.includes(',') ? machine.split(',')[1] : ''
    const mn = machine?.includes(',') ? machine.split(',')[0] : ''
    const machineName = minmax === 'min' ? mn : mx
    // Find the machine details from topologyMachines
    const nodeGroups = getValue(discriminator, '/topologyMachines') || []
    const machineData = nodeGroups.find((item) => item.topologyValue === machineName)

    // Return object with machine, cpu, memory (expected format for machine-compare init)
    if (machineData) {
      return {
        machine: machineName,
        cpu: machineData.allocatable?.cpu,
        memory: machineData.allocatable?.memory,
      }
    }
    // Return empty object if no machine found
    return {
      machine: machineName || '',
      cpu: '',
      memory: '',
    }
  }

  function getMachines(type, minmax) {
    // watchDependency('discriminator#/topologyMachines')
    const depends = minmax === 'min' ? 'max' : 'min'
    const dependantPath = `/allowedMachine-${type}-${depends}`

    // watchDependency(`discriminator#${dependantPath}`)
    const dependantMachineObj = getValue(discriminator, dependantPath)
    const dependantMachine = dependantMachineObj?.machine || ''

    const nodeGroups = getValue(discriminator, '/topologyMachines') || []

    const dependantIndex = nodeGroups?.findIndex((item) => item.topologyValue === dependantMachine)

    // Return array with text and value object (expected format for machine-compare loader)
    const machines = nodeGroups?.map((item) => {
      const text = item.topologyValue
      const subtext = `CPU: ${item.allocatable?.cpu}, Memory: ${item.allocatable?.memory}`
      return {
        text,
        subtext,
        value: {
          machine: item.topologyValue,
          cpu: item.allocatable?.cpu,
          memory: item.allocatable?.memory,
        },
      }
    })

    const filteredMachine = machines?.filter((item, ind) =>
      minmax === 'min' ? ind <= dependantIndex : ind >= dependantIndex,
    )

    return dependantIndex === -1 ? machines : filteredMachine
  }

  function hasAnnotations() {
    const annotations = getValue(
      model,
      '/resources/autoscalingKubedbComMongoDBAutoscaler/metadata/annotations',
    )
    const instance = annotations['kubernetes.io/instance-type']

    return !!instance
  }

  function hasNoAnnotations() {
    return !hasAnnotations()
  }

  function onMachineChange(type) {
    const annoPath = '/resources/autoscalingKubedbComMongoDBAutoscaler/metadata/annotations'
    const annotations = getValue(model, annoPath) || {}
    const instance = annotations['kubernetes.io/instance-type']
    let parsedInstance = {}
    try {
      if (instance) parsedInstance = JSON.parse(instance)
    } catch (e) {
      console.log(e)
      parsedInstance = {}
    }

    // Now discriminator values are objects with { machine, cpu, memory }
    const minMachineObj = getValue(discriminator, `/allowedMachine-${type}-min`)
    const maxMachineObj = getValue(discriminator, `/allowedMachine-${type}-max`)
    const minMachine = minMachineObj?.machine || ''
    const maxMachine = maxMachineObj?.machine || ''
    const minMaxMachine = `${minMachine},${maxMachine}`

    parsedInstance[type] = minMaxMachine
    const instanceString = JSON.stringify(parsedInstance)
    annotations['kubernetes.io/instance-type'] = instanceString

    // Use cpu/memory directly from the machine objects
    const minMachineAllocatable = minMachineObj
      ? { cpu: minMachineObj.cpu, memory: minMachineObj.memory }
      : null
    const maxMachineAllocatable = maxMachineObj
      ? { cpu: maxMachineObj.cpu, memory: maxMachineObj.memory }
      : null
    const allowedPath = `/resources/autoscalingKubedbComMongoDBAutoscaler/spec/compute/${type}`

    if (minMachine && maxMachine && instance !== instanceString) {
      commit('wizard/model$update', {
        path: `${allowedPath}/maxAllowed`,
        value: maxMachineAllocatable,
        force: true,
      })
      commit('wizard/model$update', {
        path: `${allowedPath}/minAllowed`,
        value: minMachineAllocatable,
        force: true,
      })
      commit('wizard/model$update', {
        path: annoPath,
        value: annotations,
        force: true,
      })
    }
  }

  function setValueFrom() {
    if (isConfigMapTypeValueFrom()) {
      return 'configMap'
    } else if (isSecretTypeValueFrom()) {
      return 'secret'
    } else {
      return 'input'
    }
  }

  function setValueFromDbDetails(path) {
    const value = getValue(model, path)
    return value
  }

  function isHidden(path) {
    const value = getValue(model, path)
    return !!value
  }

  function onEnvArrayChange() {
    const env = getValue(discriminator, '/env') || []
    let ret = {}
    // filter out temp values
    const filteredEnv = env?.map((item) => {
      const { temp, ...rest } = item
      if (temp?.valueFromType === 'input') {
        const { name, value } = rest
        ret = { name, value }
      } else if (temp?.valueFromType === 'configMap') {
        const { name } = rest
        const { configMapKeyRef } = rest?.valueFrom || {}
        ret = { name, valueFrom: { configMapKeyRef } }
      } else if (temp?.valueFromType === 'secret') {
        const { name } = rest
        const { secretKeyRef } = rest?.valueFrom || {}
        ret = { name, valueFrom: { secretKeyRef } }
      }
      return ret
    })

    if (filteredEnv.length)
      commit('wizard/model$update', {
        path: '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env',
        value: filteredEnv,
        force: true,
      })
  }

  function initEnvArray() {
    const env = getValue(model, '/resources/kubedbComMongoDB/spec/monitor/prometheus/exporter/env')

    return env || []
  }
  return {
    isEqualToTemp,
    initEnvArray,
    initMonitoring,
    onEnvArrayChange,
    getOpsRequestUrl,
    handleUnit,
    setMetadata,
    isKubedb,
    getDbDetails,
    mongoTypeEqualsTo,
    clearSpecModel,
    fetchNodeTopology,
    isNodeTopologySelected,
    setControlledResources,
    setTrigger,
    onTriggerChange,
    setApplyToIfReady,
    showOpsRequestOptions,
    onInputChangeSchedule,
    getDefaultSchedule,
    isEqualToModelPathValue,
    getResources,
    getNamespacedResourceList,
    resourceNames,
    showMonitoringSection,
    onEnableMonitoringChange,
    showCustomizeExporterSection,
    onCustomizeExporterChange,
    showBackupForm,
    isValueExistInModel,
    onNamespaceChange,
    onLabelChange,
    returnFalse,
    onAgentChange,
    getSecrets,
    initBackupData,
    isBackupDataLoadedTrue,
    setBackupType,
    getTypes,
    isBackupType,
    getContext,
    onContextChange,
    getConfigList,
    onConfigChange,
    showPause,
    showSchedule,
    showConfigList,
    setBlueprintSwitch,
    onBlueprintChange,
    setArchiverSwitch,
    onArchiverChange,
    onBackupTypeChange,
    isBindingAlreadyOn,
    addOrRemoveBinding,
    getMachines,
    setAllowedMachine,
    hasAnnotations,
    hasNoAnnotations,
    fetchTopologyMachines,
    onMachineChange,
    onValueFromChange,
    getConfigMapKeys,
    setValueFrom,
    getSecretKeys,
    setValueFromDbDetails,
    isHidden,
    setPausedValue,
    showStorageMemoryOption,
  }
}
