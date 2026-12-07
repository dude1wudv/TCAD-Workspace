"""Replay formal LHS zero-deposition acceptance without creating a response run."""

from decimal import Decimal

import month_one_draw
import month_one_response
import scheduler_supply


PROFILES = {f'LHS0{number}-development' for number in range(1, 7)}
RECEIPTS = 'local_runtime/server-codex/r06-lhs-response-supply-r1/verified-zero-reuse'
SCHEMA = 'tcad-r06-zero-source-reuse-acceptance-v1'
ERRORS = (*scheduler_supply.INVALID, ArithmeticError, StopIteration)


def verify(work, gate, contract, manifest, intents, case, record, receipt_path,
           recipe, submitted, navigation_ref, interpreters, replayed):
    case_id = case['case_id']
    manifest_sha = contract['manifest']['sha256']
    reference, = record['evidence']
    gate.need(record['schema'] == SCHEMA and record['status'] == 'accepted'
              and record['case_id'] == case_id and record['plan_sha256'] == manifest_sha
              and record['event_run_id'] is None
              and record['formal_statistics_eligible'] is record['training_eligible'] is False
              and reference['kind'] == 'zero_source_reuse' and reference['path'] == receipt_path,
              'formal acceptance identity or receipt path differs')
    receipt = gate.read_reference(work, reference)
    projection = gate.read_reference(work, receipt['projection'])
    context = gate.read_reference(work, receipt['context'])
    source = gate.read_reference(work, context['source_mapping'])
    condition = {key: case[key] for key in ('profile_id', 'radiation_id')}
    profile = condition['profile_id']
    gate.need(receipt['schema'] == 'tcad-r06-deferred-zero-reuse-v1'
              and receipt['context'] == projection['response_context'] == recipe['context']
              and receipt['event_package'] == projection['package']
              and receipt['condition'] == projection['condition'] == condition
              and projection['schema'] in ('tcad-r06-lhs-development-draw-nodal-offline-v1',
                                           'tcad-r06-lhs02-development-draw-nodal-offline-v1')
              and context['frozen'] is True and context['manifest_sha256'] == manifest_sha
              and all(context[key] == case[key] for key in (*condition, 'source_time_ns', 'deck_timing_version'))
              and source['profile_id'] == profile and projection['mesh'] == source
              and source['scale_factor'] == 1 and Decimal(source['pair_creation_energy_eV']) == Decimal('3.6')
              and source['lhs_native_navigation'] == navigation_ref,
              'reuse differs from the frozen response context or source mapping')
    native = gate.read_reference(work, receipt['native_zero'])
    control = month_one_response._frozen_control(work, gate, context['electrical'], native, profile)
    gate.referenced(work, source['zero_source'])
    gate.need(control['matched_control_collected'] is True and control['original_task_id'] == native['task_id']
              and control['original_manifest'] == native['native_manifest']
              and control['input_sha256'] == native['input_sha256']
              and source['mesh_sha256'] == native['input_sha256']['cell_msh.tdr']
              and source['zero_source']['sha256'] == native['input_sha256']['nodal-source.dat'],
              'reuse lacks the exact collected same-state control')

    package = gate.read_reference(work, receipt['event_package'])
    audit = gate.read_reference(work, package['primary_ledger_audit'])
    transport = gate.read_reference(work, package['operation'])
    navigation = gate.read_reference(work, navigation_ref)
    task = audit['executed_task_id']
    pool = navigation['pools'][task]
    geometry = gate.read_reference(work, pool['geometry_audit'])
    gate.referenced(work, source['native_mesh_review'])
    intent = intents[task]
    gate.need(navigation['schema'] == 'tcad-r06-lhs-native-navigation-v1' and navigation['primaries'] == 0
              and task == recipe['native_task_id'] and pool['status'] == 'passed'
              and all(pool[key] == value for key, value in condition.items())
              and geometry['status'] == 'passed' and geometry['profile_id'] == profile
              and geometry['region_and_material_identity_matches'] is True
              and geometry['native_mesh_sha256'] == source['mesh_sha256']
              and package['schema'] == 'tcad-r06-development-draw-event-package-v1'
              and package['condition'] == condition and package['block'] == 'S'
              and audit['operation'] == package['operation']
              and audit['event_deposition_sha256'] == package['event_deposition_sha256']
              and audit['development_pool']['manifest_sha256'] == manifest_sha
              and audit['development_pool']['radiation_id'] == case['radiation_id']
              and profile in audit['development_pool']['profile_ids']
              and intent['backend'] == 'geant4'
              and intent['run_id'] == transport['label'] == audit['transport_run_id'] == package['transport_run_id']
              and intent['input_sha256'] == pool['input_sha256'] == audit['input_sha256'] == transport['input_sha256']
              and transport['archive_sha256'] == audit['archive_sha256'] == package['transport_archive_sha256']
              and transport['origin'] == 'native_pipeline' and transport['synthetic'] is False
              and transport['remote_exit_code'] == transport['operation_task_exit_code'] == 0
              and transport['collection_verified'] is transport['parallel_slot_released'] is True,
              'reuse lacks the original verified transport or reviewed mesh')

    files = package['frozen_draw_files']
    sampling = {key: files[name] for key, name in month_one_draw.DRAW_FILES.items()}
    frozen = month_one_draw._frozen_draw(work, gate, recipe, 'S', submitted)
    gate.need(not frozen or all(sampling[key]['sha256'] == frozen[key]['sha256'] for key in sampling),
              'reuse would change the frozen draw')
    selection = gate.read_reference(work, sampling['selection'])
    if not submitted:
        pins = tuple(sampling[key]['sha256'] for key in ('frame', 'selection'))
        if pins not in replayed:
            frame = gate.read_reference(work, sampling['frame'])
            verifier = gate.referenced(work, contract['sampling_verifier'])
            gate.replay_selection(verifier, contract['sampling_verifier']['sha256'], frame, selection, interpreters)
            replayed.add(pins)
    label, = (row['label'] for row in receipt['cases'])
    event_id = label['event_id']
    gate.case_draw_binding(work, contract, manifest, {**sampling, 'event_id': event_id}, case, selection)
    selected, = (row for row in selection['draws']
                 if (row['event_id'], row['stored_bit']) == (event_id, case['stored_bit']))
    event, = (row for row in package['events'] if row['event_id'] == event_id)
    sample, = (row for row in event['responses'] if row['case_id'] == case_id)
    gate.need(package['selection_sha256'] == selection['selection_sha256']
              and selection['condition'] == condition and selection['transport_run_id'] == intent['run_id']
              and selection['response_context_sha256'] == receipt['context']['sha256']
              and type(selected['deposition_energy_eV']) in (int, float) and selected['deposition_energy_eV'] == 0
              and Decimal(event['native_silicon_ionizing_energy_eV']) == 0 and event['positive_silicon_steps'] == 0
              and event['native_event_audit']['passed'] is event['native_event_audit']['zero_si_ionizing'] is True
              and sample['inclusion_probability'] == selected['inclusion_probability'],
              'frozen primary has no verified zero-deposition equivalence')
    expected = month_one_response.deferred_zero_receipt(
        work, gate, contract, intents, receipt['projection'], projection, receipt['native_zero'], {case_id: case})
    gate.need(receipt == expected, 'receipt differs from the original native evidence replay')
    return reference


def review(work, gate, contract, manifest, settings, intents, claimed, navigation_ref, interpreters=None):
    """Return verified and explicitly blocked formal reuse by frozen case ID."""
    accepted, blocked = {}, {}
    recipes = {(row['profile_id'], row['radiation_id']): row
               for row in settings.get('natural_draws', {}).get('cells', []) if 'S' in row['blocks']}
    submitted = month_one_draw._submitted_draws(intents, contract['manifest']['sha256'])
    replayed = set()
    results = gate.path_at(work, contract['production_admissions_dir']).parent / 'results/case-acceptance'
    for case in manifest['cases']:
        profile = case.get('profile_id')
        if case['block'] != 'S' or profile not in PROFILES or case.get('holdout') is not None:
            continue
        case_id = case['case_id']
        receipt_path = f'{RECEIPTS}/{case_id}.json'
        try:
            record_path = (results / f'{case_id}.json').relative_to(work).as_posix()
            receipt_exists = gate.path_at(work, receipt_path).exists()
            record_file = gate.path_at(work, record_path)
            if not receipt_exists and not record_file.is_file():
                continue
            record = gate.read(record_file)
            if not receipt_exists and record.get('schema') != SCHEMA:
                continue
            gate.need(profile in settings['profiles'] and navigation_ref is not None,
                      'P2 has no verified native navigation release')
            gate.need(case_id not in claimed, 'case already has an original queue or run identity')
            cell = (profile, case['radiation_id'])
            accepted[case_id] = verify(work, gate, contract, manifest, intents, case, record, receipt_path,
                                       recipes[cell], submitted.get(('S', *cell)), navigation_ref,
                                       interpreters or {}, replayed)
        except ERRORS as error:
            reason = str(error) or 'expected exactly one matching evidence row'
            if isinstance(error, FileNotFoundError):
                reason = 'formal acceptance record or referenced file is missing'
            blocked[case_id] = f'awaiting verified baseline reuse: {reason}'[:200]
    return accepted, blocked
