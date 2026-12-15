import { Panel } from '../models';

export abstract class PanelRepository {
  abstract obtener(): Promise<Panel>;
}
